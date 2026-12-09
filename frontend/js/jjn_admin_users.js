/**
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-09 | 大模型：GLM-5.3-Flash
 * 后台用户管理逻辑：列表(分页+搜索) + 编辑(昵称/签名/性别弹窗) + 删除
 */
(function () {
  'use strict';

  jjn_adm_require_auth();

  var state = { page: 1, kw: '' };
  var PAGE_SIZE = 10;
  var editingId = 0;

  var tbody   = document.getElementById('jjn_adm_user_tbody');
  var kwInput = document.getElementById('jjn_adm_user_kw');
  var modal   = document.getElementById('jjn_adm_user_modal');
  var form    = document.getElementById('jjn_adm_user_form');

  document.getElementById('jjn_adm_logout').addEventListener('click', function () {
    try { localStorage.removeItem('jjn_token'); sessionStorage.removeItem('jjn_token'); } catch (e) {}
    location.href = '../login.html';
  });

  function loadList() {
    tbody.innerHTML = '<tr><td colspan="7" class="jjn_adm_loading">加载中...</td></tr>';
    jjn_adm_fetch('/api/admin/user/list?page=' + state.page + '&size=' + PAGE_SIZE + '&kw=' + encodeURIComponent(state.kw))
      .then(function (json) {
        if (!json || json.code !== 0 || !json.data) {
          console.error('[admin users] 列表失败:', json && json.message);
          jjn_adm_toast('列表加载失败');
          return;
        }
        console.log('[admin users] list ok, total:', json.data.total);
        render(json.data.list, json.data.total);
      })
      .catch(function (err) {
        if (err.message !== 'unauthorized') {
          console.error('[admin users] 请求失败', err);
          tbody.innerHTML = '<tr><td colspan="7" class="jjn_adm_loading">网络错误，请确认后端已启动</td></tr>';
        }
      });
  }

  var GENDER_TXT = { male: '男', female: '女', secret: '保密' };

  function render(list, total) {
    if (!list || !list.length) {
      tbody.innerHTML = '<tr><td colspan="7" class="jjn_adm_loading">暂无数据</td></tr>';
      return;
    }
    tbody.innerHTML = list.map(function (u) {
      return '<tr>' +
        '<td>' + u.id + '</td>' +
        '<td>' + jjn_adm_escape(u.phone) + '</td>' +
        '<td>' + jjn_adm_escape(u.nickname) + '</td>' +
        '<td>' + (GENDER_TXT[u.gender] || '保密') + '</td>' +
        '<td class="jjn_adm_td_name">' + jjn_adm_escape(u.bio || '-') + '</td>' +
        '<td>' + u.review_count + '</td>' +
        '<td class="jjn_adm_td_ops">' +
          '<button class="jjn_adm_op jjn_adm_op_edit" data-id="' + u.id + '" type="button">编辑</button>' +
          '<button class="jjn_adm_op jjn_adm_op_del" data-id="' + u.id + '" type="button">删除</button>' +
        '</td></tr>';
    }).join('');
    jjn_adm_pager(document.getElementById('jjn_adm_user_info'),
      document.getElementById('jjn_adm_user_prev'),
      document.getElementById('jjn_adm_user_next'), state.page, total, PAGE_SIZE);
  }

  /* 编辑弹窗（数据从行内取） */
  tbody.addEventListener('click', function (e) {
    var btn = e.target.closest('.jjn_adm_op');
    if (!btn) return;
    var cells = btn.closest('tr').querySelectorAll('td');
    var id = parseInt(btn.getAttribute('data-id'));

    if (btn.classList.contains('jjn_adm_op_del')) {
      if (!confirm('确定删除用户 #' + id + '（' + cells[2].textContent + '）吗？')) return;
      jjn_adm_fetch('/api/admin/user/' + id, { method: 'DELETE' })
        .then(function (json) {
          console.log('[admin users] delete:', json);
          jjn_adm_toast(json.message || '已删除');
          loadList();
        })
        .catch(function (err) { if (err.message !== 'unauthorized') jjn_adm_toast('删除失败'); });
      return;
    }

    editingId = id;
    document.getElementById('jjn_adm_user_modal_title').textContent = '编辑用户 #' + id;
    var f = form.elements;
    f.nickname.value = cells[2].textContent;
    f.bio.value = cells[4].textContent === '-' ? '' : cells[4].textContent;
    f.gender.value = 'secret';
    modal.hidden = false;
  });

  document.getElementById('jjn_adm_user_search').addEventListener('click', function () {
    state.kw = kwInput.value.trim();
    state.page = 1;
    loadList();
  });
  kwInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') document.getElementById('jjn_adm_user_search').click();
  });
  document.getElementById('jjn_adm_user_prev').addEventListener('click', function () { state.page--; loadList(); });
  document.getElementById('jjn_adm_user_next').addEventListener('click', function () { state.page++; loadList(); });
  document.getElementById('jjn_adm_user_cancel').addEventListener('click', function () { modal.hidden = true; });
  modal.querySelector('.jjn_adm_modal_mask').addEventListener('click', function () { modal.hidden = true; });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    jjn_adm_fetch('/api/admin/user/' + editingId, {
      method: 'PUT',
      body: { nickname: f.nickname.value, bio: f.bio.value, gender: f.gender.value }
    }).then(function (json) {
      console.log('[admin users] save:', json);
      if (json && json.code === 0) {
        jjn_adm_toast(json.message || '保存成功');
        modal.hidden = true;
        loadList();
      } else {
        jjn_adm_toast((json && json.message) || '保存失败');
      }
    }).catch(function (err) { if (err.message !== 'unauthorized') jjn_adm_toast('保存失败'); });
  });

  loadList();
})();
