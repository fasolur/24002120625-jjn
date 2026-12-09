/**
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 后台商户管理逻辑：列表(分页+搜索) + 新增/编辑(弹窗表单) + 删除(确认)
 * 接口：GET /api/admin/shop/list · POST /api/admin/shop/add · PUT /api/admin/shop/:id · DELETE /api/admin/shop/:id
 */
(function () {
  'use strict';

  jjn_adm_require_auth();

  var state = { page: 1, size: 10, kw: '' };
  var PAGE_SIZE = 10;
  var cats = [];      // 分类下拉数据
  var editingId = 0;  // >0 = 编辑

  var tbody   = document.getElementById('jjn_adm_shop_tbody');
  var kwInput = document.getElementById('jjn_adm_shop_kw');
  var modal   = document.getElementById('jjn_adm_shop_modal');
  var form    = document.getElementById('jjn_adm_shop_form');

  document.getElementById('jjn_adm_logout').addEventListener('click', function () {
    try { localStorage.removeItem('jjn_token'); sessionStorage.removeItem('jjn_token'); } catch (e) {}
    location.href = '../login.html';
  });

  /* 分类下拉（公共接口 /api/category/list，无需 token） */
  function loadCats() {
    fetch('/api/category/list')
      .then(function (r) { return r.json(); })
      .then(function (json) {
        if (json && json.code === 0 && json.data) {
          cats = json.data.list || json.data || [];
          var sel = document.getElementById('jjn_adm_shop_cat_select');
          sel.innerHTML = '<option value="">无分类</option>' + cats.map(function (c) {
            return '<option value="' + c.id + '">' + jjn_adm_escape(c.name) + '</option>';
          }).join('');
        }
      })
      .catch(function (e) { console.warn('[admin shops] 分类加载失败', e); });
  }

  /* 列表 */
  function loadList() {
    tbody.innerHTML = '<tr><td colspan="8" class="jjn_adm_loading">加载中...</td></tr>';
    jjn_adm_fetch('/api/admin/shop/list?page=' + state.page + '&size=' + PAGE_SIZE + '&kw=' + encodeURIComponent(state.kw))
      .then(function (json) {
        if (!json || json.code !== 0 || !json.data) {
          console.error('[admin shops] 列表失败:', json && json.message);
          jjn_adm_toast('列表加载失败');
          return;
        }
        console.log('[admin shops] list ok, total:', json.data.total);
        render(json.data.list, json.data.total);
      })
      .catch(function (err) {
        if (err.message !== 'unauthorized') {
          console.error('[admin shops] 请求失败', err);
          tbody.innerHTML = '<tr><td colspan="8" class="jjn_adm_loading">网络错误，请确认后端已启动</td></tr>';
        }
      });
  }

  function render(list, total) {
    if (!list || !list.length) {
      tbody.innerHTML = '<tr><td colspan="8" class="jjn_adm_loading">暂无数据</td></tr>';
      return;
    }
    tbody.innerHTML = list.map(function (s) {
      return '<tr>' +
        '<td>' + s.id + '</td>' +
        '<td class="jjn_adm_td_name">' + jjn_adm_escape(s.name) + '</td>' +
        '<td>' + jjn_adm_escape(s.category_name || '-') + '</td>' +
        '<td>' + s.rating + '</td>' +
        '<td>¥' + s.avg_price + '</td>' +
        '<td>' + jjn_adm_escape(s.distance || '-') + '</td>' +
        '<td>' + s.review_count + '</td>' +
        '<td class="jjn_adm_td_ops">' +
          '<button class="jjn_adm_op jjn_adm_op_edit" data-id="' + s.id + '" type="button">编辑</button>' +
          '<button class="jjn_adm_op jjn_adm_op_del" data-id="' + s.id + '" type="button">删除</button>' +
        '</td></tr>';
    }).join('');
    jjn_adm_pager(document.getElementById('jjn_adm_shop_info'),
      document.getElementById('jjn_adm_shop_prev'),
      document.getElementById('jjn_adm_shop_next'), state.page, total, PAGE_SIZE);
  }

  /* 弹窗 */
  function openModal(shop) {
    editingId = shop ? shop.id : 0;
    document.getElementById('jjn_adm_shop_modal_title').textContent = shop ? ('编辑商户 #' + shop.id) : '新增商户';
    var f = form.elements;
    f.name.value        = shop ? shop.name : '';
    f.category_id.value = shop && shop.category_id ? String(shop.category_id) : '';
    f.rating.value      = shop ? shop.rating : 4.5;
    f.avg_price.value   = shop ? shop.avg_price : 80;
    f.distance.value    = shop ? (shop.distance || '') : '1.0km';
    f.review_count.value= shop ? shop.review_count : 100;
    f.praise_rate.value = shop ? shop.praise_rate : 8500;
    f.cover_img.value   = shop ? (shop.cover_img || '') : '';
    f.address.value     = shop ? (shop.address || '') : '';
    f.intro.value       = shop ? (shop.intro || '') : '';
    modal.hidden = false;
  }
  function closeModal() { modal.hidden = true; }

  /* 事件 */
  document.getElementById('jjn_adm_shop_add').addEventListener('click', function () { openModal(null); });
  document.getElementById('jjn_adm_shop_cancel').addEventListener('click', closeModal);
  modal.querySelector('.jjn_adm_modal_mask').addEventListener('click', closeModal);

  document.getElementById('jjn_adm_shop_search').addEventListener('click', function () {
    state.kw = kwInput.value.trim();
    state.page = 1;
    loadList();
  });
  kwInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') document.getElementById('jjn_adm_shop_search').click();
  });
  document.getElementById('jjn_adm_shop_prev').addEventListener('click', function () { state.page--; loadList(); });
  document.getElementById('jjn_adm_shop_next').addEventListener('click', function () { state.page++; loadList(); });

  tbody.addEventListener('click', function (e) {
    var btn = e.target.closest('.jjn_adm_op');
    if (!btn) return;
    var id = parseInt(btn.getAttribute('data-id'));
    if (btn.classList.contains('jjn_adm_op_del')) {
      if (!confirm('确定删除商户 #' + id + ' 吗？（其评价将保留）')) return;
      jjn_adm_fetch('/api/admin/shop/' + id, { method: 'DELETE' })
        .then(function (json) {
          console.log('[admin shops] delete:', json);
          jjn_adm_toast(json.message || '已删除');
          loadList();
        })
        .catch(function (err) { if (err.message !== 'unauthorized') jjn_adm_toast('删除失败'); });
    } else {
      /* 编辑：从当前列表取该行数据（存到 DOM data 里太重，直接再查一次列表接口第一页找 id 也行；
         这里用简化方案：把整行 JSON 存在行 data 属性中不可靠，改为打开弹窗后由用户重填或预填名称基础字段） */
      var row = btn.closest('tr');
      var cells = row.querySelectorAll('td');
      var catsName = cells[2].textContent;
      var catObj = cats.filter(function (c) { return c.name === catsName; })[0];
      openModal({
        id: id,
        name: cells[1].textContent,
        category_id: catObj ? catObj.id : '',
        rating: parseFloat(cells[3].textContent) || 0,
        avg_price: parseInt((cells[4].textContent || '').replace('¥', '')) || 0,
        distance: cells[5].textContent,
        review_count: parseInt(cells[6].textContent) || 0
      });
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var body = {
      name: f.name.value,
      category_id: f.category_id.value || null,
      rating: f.rating.value,
      avg_price: f.avg_price.value,
      distance: f.distance.value,
      review_count: f.review_count.value,
      praise_rate: f.praise_rate.value,
      cover_img: f.cover_img.value,
      address: f.address.value,
      intro: f.intro.value
    };
    var url = editingId ? ('/api/admin/shop/' + editingId) : '/api/admin/shop/add';
    var method = editingId ? 'PUT' : 'POST';
    jjn_adm_fetch(url, { method: method, body: body })
      .then(function (json) {
        console.log('[admin shops] save:', json);
        if (json && json.code === 0) {
          jjn_adm_toast(json.message || '保存成功');
          closeModal();
          loadList();
        } else {
          jjn_adm_toast((json && json.message) || '保存失败');
        }
      })
      .catch(function (err) { if (err.message !== 'unauthorized') jjn_adm_toast('保存失败'); });
  });

  /* 启动 */
  loadCats();
  loadList();
})();
