/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-07 | 大模型：Trae
 * 骨架首页：canvas 粒子背景动画 + 后端健康检查
 */
(function () {
  'use strict';

  /* ======= Canvas 粒子动画 ======= */
  var jjn_canvas = document.getElementById('jjn_sk_canvas');
  var jjn_ctx = jjn_canvas.getContext('2d');
  var jjn_particles = [];
  var jjn_particleCount = 70;

  function jjn_resizeCanvas() {
    jjn_canvas.width = window.innerWidth;
    jjn_canvas.height = window.innerHeight;
  }
  jjn_resizeCanvas();
  window.addEventListener('resize', jjn_resizeCanvas);

  function jjn_Particle() {
    this.x = Math.random() * jjn_canvas.width;
    this.y = Math.random() * jjn_canvas.height;
    this.vx = (Math.random() - 0.5) * 0.6;
    this.vy = (Math.random() - 0.5) * 0.6;
    this.r = Math.random() * 1.8 + 0.6;
  }
  jjn_Particle.prototype.update = function () {
    this.x += this.vx; this.y += this.vy;
    if (this.x < 0) this.x = jjn_canvas.width;
    if (this.x > jjn_canvas.width) this.x = 0;
    if (this.y < 0) this.y = jjn_canvas.height;
    if (this.y > jjn_canvas.height) this.y = 0;
  };
  jjn_Particle.prototype.draw = function () {
    jjn_ctx.beginPath();
    jjn_ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    jjn_ctx.fillStyle = 'rgba(255,209,0,0.7)';
    jjn_ctx.fill();
  };

  for (var i = 0; i < jjn_particleCount; i++) {
    jjn_particles.push(new jjn_Particle());
  }

  function jjn_drawLines() {
    for (var i = 0; i < jjn_particles.length; i++) {
      for (var j = i + 1; j < jjn_particles.length; j++) {
        var dx = jjn_particles[i].x - jjn_particles[j].x;
        var dy = jjn_particles[i].y - jjn_particles[j].y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          jjn_ctx.beginPath();
          jjn_ctx.strokeStyle = 'rgba(255,77,77,' + (0.25 * (1 - dist / 120)) + ')';
          jjn_ctx.lineWidth = 0.6;
          jjn_ctx.moveTo(jjn_particles[i].x, jjn_particles[i].y);
          jjn_ctx.lineTo(jjn_particles[j].x, jjn_particles[j].y);
          jjn_ctx.stroke();
        }
      }
    }
  }

  function jjn_animate() {
    jjn_ctx.clearRect(0, 0, jjn_canvas.width, jjn_canvas.height);
    for (var i = 0; i < jjn_particles.length; i++) {
      jjn_particles[i].update();
      jjn_particles[i].draw();
    }
    jjn_drawLines();
    requestAnimationFrame(jjn_animate);
  }
  jjn_animate();

  /* ======= 后端健康检查（输出到控制台） ======= */
  fetch('/api/health').then(function (r) { return r.json(); })
    .then(function (d) { console.log('[后端健康检查]', d); })
    .catch(function (e) { console.warn('[后端未启动]', e.message); });
})();
