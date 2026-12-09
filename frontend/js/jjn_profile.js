/*
 * 姓名：冀佳宁 | 学号：24002120625
 * 时间：2026-12-07 | 大模型：Trae
 * Profile / 我的 页面交互：Tab 切换、宫格点击、笔记发布提示、返回顶部滚动监听
 */

(function () {
  "use strict";

  /* ====== 1. Tab 切换（动态 / 评价 / 笔记 / 口袋专辑） ====== */
  var tabs = document.querySelectorAll(".jjn_pro_tab");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) { t.classList.remove("jjn_pro_tab_active"); });
      tab.classList.add("jjn_pro_tab_active");
      var name = tab.getAttribute("data-tab");
      console.log("[Profile] 切换 Tab:", name);
    });
  });

  /* ====== 2. 功能宫格点击（给轻微反馈） ====== */
  var gridItems = document.querySelectorAll(".jjn_pro_grid_item");
  gridItems.forEach(function (item) {
    item.addEventListener("click", function () {
      var name = item.getAttribute("data-name");
      console.log("[Profile] 点击功能:", name);
      alert("你点击了 「" + name + "」（演示用）");
    });
  });

  /* ====== 3. 两列卡片点击 ====== */
  var cols = document.querySelectorAll(".jjn_pro_col");
  cols.forEach(function (col) {
    col.addEventListener("click", function () {
      var title = col.querySelector(".jjn_pro_col_title span").textContent;
      console.log("[Profile] 点击卡片:", title);
      alert("你点击了 「" + title + "」（演示用）");
    });
  });

  /* ====== 4. 发笔记按钮 ====== */
  var publishBtn = document.getElementById("jjn_pro_publish_btn");
  if (publishBtn) {
    publishBtn.addEventListener("click", function () {
      console.log("[Profile] 点击发笔记");
      if (confirm("即将跳转到发布笔记页（演示用，此处为确认弹窗）")) {
        // 演示用途，跳转到 list.html 或 home.html 之一
        window.location.href = "home.html";
      }
    });
  }

  /* ====== 5. 生活家计划 Banner 按钮 ====== */
  var bannerBtn = document.querySelector(".jjn_pro_banner_btn");
  if (bannerBtn) {
    bannerBtn.addEventListener("click", function () {
      console.log("[Profile] 点击抢先体验");
      alert("「生活家计划」抢先体验（演示用）");
    });
  }

  /* ====== 6. 返回顶部：滚动监听 + 显示隐藏 ====== */
  var backTop = document.getElementById("jjn_back_top");
  window.addEventListener("scroll", function () {
    if (!backTop) return;
    if (window.scrollY > 260) {
      backTop.classList.add("jjn_back_top_show");
    } else {
      backTop.classList.remove("jjn_back_top_show");
    }
  });
  if (backTop) {
    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  console.log("[Profile] 页面初始化完成 · 冀佳宁 · 24002120625");
})();
