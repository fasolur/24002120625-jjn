/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-04 | 大模型：Trae
 * 首页脚本：canvas 粒子网络背景动画 + 后端健康检查联通验证
 */
(function () {
  const jjn_canvas = document.getElementById('jjn_bgCanvas');
  const jjn_ctx = jjn_canvas.getContext('2d');
  let jjn_particles = [];
  let jjn_animationId = null;

  // 调整 canvas 尺寸，适配窗口
  function jjn_resizeCanvas() {
    jjn_canvas.width = window.innerWidth;
    jjn_canvas.height = window.innerHeight;
  }

  // 粒子类
  function jjn_createParticle() {
    return {
      x: Math.random() * jjn_canvas.width,
      y: Math.random() * jjn_canvas.height,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      radius: Math.random() * 2 + 1
    };
  }

  // 初始化粒子
  function jjn_initParticles() {
    jjn_particles = [];
    const jjn_count = Math.min(90, Math.floor((jjn_canvas.width * jjn_canvas.height) / 16000));
    for (let i = 0; i < jjn_count; i++) {
      jjn_particles.push(jjn_createParticle());
    }
  }

  // 绘制一帧
  function jjn_drawFrame() {
    jjn_ctx.clearRect(0, 0, jjn_canvas.width, jjn_canvas.height);

    for (let i = 0; i < jjn_particles.length; i++) {
      const jjn_p = jjn_particles[i];
      jjn_p.x += jjn_p.vx;
      jjn_p.y += jjn_p.vy;

      // 边界反弹
      if (jjn_p.x < 0 || jjn_p.x > jjn_canvas.width) jjn_p.vx *= -1;
      if (jjn_p.y < 0 || jjn_p.y > jjn_canvas.height) jjn_p.vy *= -1;

      jjn_ctx.beginPath();
      jjn_ctx.arc(jjn_p.x, jjn_p.y, jjn_p.radius, 0, Math.PI * 2);
      jjn_ctx.fillStyle = 'rgba(255, 216, 111, 0.8)';
      jjn_ctx.fill();
    }

    // 连接相近粒子
    for (let i = 0; i < jjn_particles.length; i++) {
      for (let j = i + 1; j < jjn_particles.length; j++) {
        const jjn_dx = jjn_particles[i].x - jjn_particles[j].x;
        const jjn_dy = jjn_particles[i].y - jjn_particles[j].y;
        const jjn_dist = Math.sqrt(jjn_dx * jjn_dx + jjn_dy * jjn_dy);
        if (jjn_dist < 130) {
          jjn_ctx.beginPath();
          jjn_ctx.moveTo(jjn_particles[i].x, jjn_particles[i].y);
          jjn_ctx.lineTo(jjn_particles[j].x, jjn_particles[j].y);
          jjn_ctx.strokeStyle = 'rgba(161, 140, 209,' + (1 - jjn_dist / 130) * 0.6 + ')';
          jjn_ctx.lineWidth = 1;
          jjn_ctx.stroke();
        }
      }
    }

    jjn_animationId = requestAnimationFrame(jjn_drawFrame);
  }

  function jjn_initCanvas() {
    jjn_resizeCanvas();
    jjn_initParticles();
    jjn_drawFrame();
  }

  // 后端联通验证：输出到控制台
  function jjn_checkBackend() {
    fetch('/api/health')
      .then(function (jjn_res) { return jjn_res.json(); })
      .then(function (jjn_data) {
        console.log('后端健康检查返回:', jjn_data);
      })
      .catch(function (jjn_err) {
        console.error('后端健康检查失败（后端可能未启动）:', jjn_err);
      });
  }

  window.addEventListener('resize', function () {
    jjn_resizeCanvas();
    jjn_initParticles();
  });

  jjn_initCanvas();
  jjn_checkBackend();
})();
