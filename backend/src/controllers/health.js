/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-04 | 大模型：Trae
 * 健康检查控制器
 */
function jjn_getHealth(req, res) {
  res.json({
    code: 0,
    msg: 'success',
    data: {
      status: 'ok',
      service: 'dianping-backend',
      time: new Date().toISOString()
    }
  });
}

module.exports = { jjn_getHealth };
