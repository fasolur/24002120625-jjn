/**
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 后台仪表盘逻辑：token 校验 → GET /api/admin/stat/overview → 填充统计卡 + 3 张 ECharts
 */
(function () {
  'use strict';

  var token = jjn_adm_require_auth();

  /* 退出登录 */
  document.getElementById('jjn_adm_logout').addEventListener('click', function () {
    try {
      localStorage.removeItem('jjn_token');
      sessionStorage.removeItem('jjn_token');
    } catch (e) {}
    location.href = '../login.html';
  });

  function loadOverview() {
    jjn_adm_fetch('/api/admin/stat/overview')
      .then(function (json) {
        if (!json || json.code !== 0 || !json.data) {
          console.error('[dashboard] 统计接口失败:', json && json.message);
          jjn_adm_toast('统计数据加载失败');
          return;
        }
        console.log('[dashboard] overview ok');
        renderTotals(json.data.totals);
        renderCharts(json.data);
      })
      .catch(function (err) {
        if (err.message !== 'unauthorized') {
          console.error('[dashboard] 请求失败', err);
          jjn_adm_toast('网络错误，请确认后端已启动');
        }
      });
  }

  /* 统计卡片（数字滚动动画） */
  function renderTotals(t) {
    if (!t) return;
    jjn_countUp('jjn_adm_card_shop', t.shop_total);
    jjn_countUp('jjn_adm_card_user', t.user_total);
    jjn_countUp('jjn_adm_card_review', t.review_total);
    jjn_countUp('jjn_adm_card_cat', t.category_total);
    document.getElementById('jjn_adm_card_rating').textContent = t.rating_avg;
    document.getElementById('jjn_adm_card_price').textContent = t.price_avg;
  }

  /* 滚动数字（animation 效果之一） */
  function jjn_countUp(id, target) {
    var el = document.getElementById(id);
    var start = 0, dur = 600, t0 = null;
    target = Number(target) || 0;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      el.textContent = Math.round(start + (target - start) * p);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* 三张图表 */
  function renderCharts(data) {
    /* 饼图：分类商户数 */
    var pie = echarts.init(document.getElementById('jjn_adm_chart_pie'));
    pie.setOption({
      tooltip: { trigger: 'item' },
      color: ['#ff4d2d', '#ff9a2b', '#ffd100', '#2bbf6b', '#3a8bff', '#8a3ff0', '#ff6a8a', '#5bc4d0', '#b8924a', '#9aa0a6'],
      series: [{
        type: 'pie', radius: ['38%', '66%'],
        label: { fontSize: 10 },
        data: (data.category_dist || []).map(function (x) { return { name: x.name, value: x.cnt }; })
      }]
    });

    /* 柱状图：评分分布 */
    var bar = echarts.init(document.getElementById('jjn_adm_chart_bar'));
    bar.setOption({
      tooltip: {},
      grid: { left: 34, right: 16, top: 24, bottom: 24 },
      xAxis: { type: 'category', data: (data.rating_dist || []).map(function (x) { return x.label; }), axisLabel: { fontSize: 10 } },
      yAxis: { type: 'value', axisLabel: { fontSize: 10 } },
      series: [{
        type: 'bar', barWidth: 26,
        itemStyle: { color: '#ff4d2d', borderRadius: [4, 4, 0, 0] },
        data: (data.rating_dist || []).map(function (x) { return x.cnt; })
      }]
    });

    /* 横向条形图：热门指数 TOP5 */
    var hot = echarts.init(document.getElementById('jjn_adm_chart_hot'));
    var hotData = (data.top_hot || []).slice().reverse();
    hot.setOption({
      tooltip: {},
      grid: { left: 150, right: 30, top: 16, bottom: 24 },
      xAxis: { type: 'value', max: 100, axisLabel: { fontSize: 10 } },
      yAxis: {
        type: 'category',
        data: hotData.map(function (x) { return x.name.length > 12 ? x.name.slice(0, 12) + '…' : x.name; }),
        axisLabel: { fontSize: 10 }
      },
      series: [{
        type: 'bar', barWidth: 14,
        itemStyle: { color: '#ff9a2b', borderRadius: [0, 7, 7, 0] },
        label: { show: true, position: 'right', fontSize: 10, color: '#ff4d2d' },
        data: hotData.map(function (x) { return x.hot; })
      }]
    });

    window.addEventListener('resize', function () { pie.resize(); bar.resize(); hot.resize(); });
  }

  loadOverview();
})();
