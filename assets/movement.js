const canvas = document.querySelector("[data-movement]");
const ctx = canvas.getContext("2d");

if (ctx) mountMovement(ctx);

function mountMovement(ctx) {
  const size = 480;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = size * scale;
  canvas.height = size * scale;
  ctx.scale(scale, scale);

  const center = size / 2;
  const driveTeeth = 42;
  const driveRadius = driveTeeth * 1.9;
  const drive = { x: center, y: center, teeth: driveTeeth, angle: 0, ratio: 1, copper: false };
  const gears = [
    drive,
    meshedGear(24, 157, true),
    meshedGear(18, 230, false),
    meshedGear(22, 328, true),
    meshedGear(18, 55, false),
  ];
  for (const gear of gears) {
    gear.radius = gear.teeth * 1.9;
    gear.outline = gearOutline(gear.teeth, gear.radius);
  }

  const fixtures = [
    { x: 147, y: 103, angle: 0.4 },
    { x: 318, y: 106, angle: 1.3 },
    { x: 375, y: 264, angle: -0.35 },
    { x: 322, y: 378, angle: 0.88 },
    { x: 118, y: 361, angle: -0.63 },
  ];

  function meshedGear(teeth, degrees, copper) {
    const direction = degrees * Math.PI / 180;
    const distance = driveRadius + teeth * 1.9;
    return {
      x: center + Math.cos(direction) * distance,
      y: center + Math.sin(direction) * distance,
      teeth,
      angle: direction + Math.PI + (direction * driveTeeth - Math.PI) / teeth,
      ratio: -driveTeeth / teeth,
      copper,
    };
  }

  function render(phase) {
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.translate(center, center);
    const plate = ctx.createRadialGradient(-38, -40, 8, 0, 0, 206);
    plate.addColorStop(0, "#2b4840");
    plate.addColorStop(0.73, "#1e312b");
    plate.addColorStop(1, "#111e1b");
    disc(ctx, 0, 0, 197, plate);
    ctx.lineWidth = 1;
    for (const radius of [159, 177, 190, 197]) {
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.strokeStyle = radius === 197 ? "#a88756" : "#456258";
      ctx.stroke();
    }
    ctx.restore();

    for (const gear of gears) drawGear(ctx, gear, phase);
    for (const { x, y, angle } of fixtures) drawScrew(ctx, x, y, angle);
  }

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let frameId;

  function animate(time) {
    render(time / 6300);
    frameId = window.requestAnimationFrame(animate);
  }

  function updatePlayback() {
    if (visible && !motion.matches) {
      if (frameId === undefined) frameId = window.requestAnimationFrame(animate);
    } else if (frameId !== undefined) {
      window.cancelAnimationFrame(frameId);
      frameId = undefined;
    }
  }

  render(0);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  });
  observer.observe(canvas);
  motion.addEventListener("change", updatePlayback);
}

function gearOutline(teeth, radius) {
  const outline = new Path2D();
  const toothAngle = Math.PI * 2 / teeth;
  for (let tooth = 0; tooth < teeth; tooth++) {
    const angle = tooth * toothAngle;
    outline.lineTo(...polar(radius - 4, angle - toothAngle * 0.5));
    outline.lineTo(...polar(radius + 3.2, angle - toothAngle * 0.2));
    outline.lineTo(...polar(radius + 3.2, angle + toothAngle * 0.2));
    outline.lineTo(...polar(radius - 4, angle + toothAngle * 0.5));
  }
  outline.closePath();

  const spokes = teeth > 30 ? 6 : 4;
  const spokeAngle = Math.PI * 2 / spokes;
  const openingOuter = radius - 11;
  const openingInner = Math.max(12, radius * 0.32);
  for (let spoke = 0; spoke < spokes; spoke++) {
    const start = spoke * spokeAngle + 0.16;
    const end = (spoke + 1) * spokeAngle - 0.16;
    outline.moveTo(...polar(openingOuter, start));
    outline.arc(0, 0, openingOuter, start, end);
    outline.lineTo(...polar(openingInner, end));
    outline.arc(0, 0, openingInner, end, start, true);
    outline.closePath();
  }
  return outline;
}

function polar(radius, angle) {
  return [radius * Math.cos(angle), radius * Math.sin(angle)];
}

function drawGear(ctx, gear, phase) {
  ctx.save();
  ctx.translate(gear.x, gear.y);
  ctx.rotate(gear.angle + phase * gear.ratio);
  const metal = ctx.createLinearGradient(-gear.radius, -gear.radius, gear.radius, gear.radius);
  metal.addColorStop(0, gear.copper ? "#c99872" : "#e2c896");
  metal.addColorStop(0.47, gear.copper ? "#93705a" : "#a2885b");
  metal.addColorStop(1, gear.copper ? "#674f42" : "#746447");
  ctx.fillStyle = metal;
  ctx.fill(gear.outline, "evenodd");
  ctx.strokeStyle = gear.copper ? "#dfaa83" : "#debf89";
  ctx.lineWidth = 0.72;
  ctx.stroke(gear.outline);
  disc(ctx, 0, 0, gear.teeth > 30 ? 14 : 9, "#314a3e");
  disc(ctx, 0, 0, gear.teeth > 30 ? 10 : 6, "#8f7953");
  disc(ctx, 0, 0, gear.teeth > 30 ? 4 : 2.8, "#1d312a");
  ctx.restore();
}

function drawScrew(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  disc(ctx, 0, 0, 7, "#334a42");
  disc(ctx, 0, 0, 5.3, "#b2a483");
  ctx.fillStyle = "#30423b";
  ctx.fillRect(-4, -0.8, 8, 1.6);
  ctx.restore();
}

function disc(ctx, x, y, radius, fill) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}
