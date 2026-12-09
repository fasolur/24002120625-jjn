/**
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 后台分类管理逻辑：列表 + 新增/编辑/删除（DELETE 时商户分类置空，不级联删）
 */
(function () {
  'use strict';

  jjn_adm_require_auth();

  var editingId = 0;
  var tbody = document.getElementById('jjn_adm_cat_tbody');
  var modal = document.getElementById('jjn_adm_cat_modal');
  var form  = document.getElementById('jjn_adm_cat_form');

  document.getElementById('jjn_adm_logout').addEventListener('click', function () {
    try { localStorage.removeItem('jjn_token'); sessionStorage.removeItem('jjn_token'); } catch (e) {}
    location.href = '../login.html';
  });

  function loadList() {
    fetch('/api/category/list')
      .then(function (r) { return r.json(); })
      .then(function (json) {
        if (!json || json.code !== 0 || !json.data) {
          console.error('[admin cats] 列表失败');
          return;
        }
        var list = json.data.list || json.data || [];
        console.log('[admin cats] list ok,', list.length, '条');
        tbody.innerHTML = list.map(function (c) {
          var icon = String(c.icon || '');
          var iconHtml = icon.indexOf('icon-') === 0
            ? '<i class="iconfont ' + jjn_adm_escape(icon) + '"></i>'
            : jjn_adm_escape(icon);
          return '<tr>' +
            '<td>' + c.id + '</td>' +
            '<td class="jjn_adm_td_icon">' + iconHtml + '</td>' +
            '<td>' + jjn_adm_escape(c.name) + '</td>' +
            '<td>' + c.sort_order + '</td>' +
            '<td class="jjn_adm_td_ops">' +
              '<button class="jjn_adm_op jjn_adm_op_edit" data-id="' + c.id + '" type="button">编辑</button>' +
              '<button class="jjn_adm_op jjn_adm_op_del" data-id="' + c.id + '" type="button">删除</button>' +
            '</td></tr>';
        }).join('');
      })
      .catch(function (e) {
        console.error('[admin cats] 请求失败', e);
        tbody.innerHTML = '<tr><td colspan="5" class="jjn_adm_loading">网络错误，请确认后端已启动</td></tr>';
      });
  }

  function openModal(cat) {
    editingId = cat ? cat.id : 0;
    document.getElementById('jjn_adm_cat_modal_title').textContent = cat ? ('编辑分类 #' + cat.id) : '新增分类';
    var f = form.elements;
    f.name.value = cat ? cat.name : '';
    f.icon.value = cat ? (cat.icon || '') : '';
    f.sort_order.value = cat ? cat.sort_order : 99;
    modal.hidden = false;
  }

  document.getElementById('jjn_adm_cat_add').addEventListener('click', function () { openModal(null); });
  document.getElementById('jjn_adm_cat_cancel').addEventListener('click', function () { modal.hidden = true; });
  modal.querySelector('.jjn_adm_modal_mask').addEventListener('click', function () { modal.hidden = true; });

  tbody.addEventListener('click', function (e) {
    var btn = e.target.closest('.jjn_adm_op');
    if (!btn) return;
    var id = parseInt(btn.getAttribute('data-id'));
    if (btn.classList.contains('jjn_adm_op_del')) {
      if (!confirm('删除分类 #' + id + ' 后相关商户的分类将置空，确定？')) return;
      jjn_adm_fetch('/api/admin/category/' + id, { method: 'DELETE' })
        .then(function (json) {
          console.log('[admin cats] delete:', json);
          jjn_adm_toast(json.message || '已删除');
          loadList();
        })
        .catch(function (err) { if (err.message !== 'unauthorized') jjn_adm_toast('删除失败'); });
    } else {
      var cells = btn.closest('tr').querySelectorAll('td');
      var rawIcon = cells[1].querySelector('.iconfont')
        ? cells[1].querySelector('.iconfont').className.replace('iconfont', '').trim()
        : cells[1].textContent;
      openModal({ id: id, name: cells[2].textContent, icon: rawIcon, sort_order: parseInt(cells[3].textContent) || 99 });
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var body = { name: f.name.value, icon: f.icon.value, sort_order: f.sort_order.value };
    var url = editingId ? ('/api/admin/category/' + editingId) : '/api/admin/category/add';
    var method = editingId ? 'PUT' : 'POST';
    jjn_adm_fetch(url, { method: method, body: body })
      .then(function (json) {
        console.log('[admin cats] save:', json);
        if (json && json.code === 0) {
          jjn_adm_toast(json.message || '保存成功');
          modal.hidden = true;
          loadList();
        } else {
          jjn_adm_toast((json && json.message) || '保存失败');
        }
      })
      .catch(function (err) { if (err.message !== 'unauthorized') jjn_adm_toast('保存失败'); });
  });

  loadList();
})();
