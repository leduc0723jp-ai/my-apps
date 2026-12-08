"use strict";

// =========================================
// 1. 音声ファイルの設定
// =========================================

const successAudio = new Audio("sound/success-notification.wav");
const errorAudio = new Audio("sound/error-notification.wav");

function playSuccessSound() {
  successAudio.currentTime = 0;

  successAudio.play().catch(function (error) {
    console.log("Success sound error:", error);
  });
}

function playErrorSound() {
  errorAudio.currentTime = 0;

  errorAudio.play().catch(function (error) {
    console.log("Error sound error:", error);
  });
}

// =========================================
// 2. 共通処理
// =========================================

// HTMLに表示する文字列をエスケープする
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// 入力欄をクリアする
function clearInput() {
  document.getElementById("textKey").value = "";
  document.getElementById("textMemo").value = "";
}

// =========================================
// 3. Memo情報のHTMLを作成
// =========================================

// 1件のMemoを表示する
function createMemoInfoHtml(key, value) {
  return `
    <div class="swal-memo-box">
      <div class="swal-memo-key">
        Key: ${escapeHtml(key)}
      </div>

      <div class="swal-memo-content">
        ${escapeHtml(value)}
      </div>
    </div>
  `;
}

// 複数のMemoを表示する
function createMemoListHtml(memoList) {
  if (!memoList || memoList.length === 0) {
    return `
      <div class="swal-memo-empty">
        表示するMemoはありません。
      </div>
    `;
  }

  let html = '<div class="swal-memo-list">';

  memoList.forEach(function (memo) {
    html += `
      <div class="swal-memo-item">
        <div class="swal-memo-key">
          Key: ${escapeHtml(memo.key)}
        </div>

        <div class="swal-memo-content">
          ${escapeHtml(memo.value)}
        </div>
      </div>
    `;
  });

  html += "</div>";

  return html;
}

// LocalStorageからMemoの内容を取得して保存する
function getMemoSnapshots(keys) {
  return keys.map(function (key) {
    return {
      key: key,
      value: localStorage.getItem(key) ?? "",
    };
  });
}

// =========================================
// 4. カスタムPopup
// =========================================

// デフォルトの緑のチェック・赤いXを使わず、
// 操作内容をテキストで表示するPopup
function showMemoPopup(options) {
  const label = options.label || "お知らせ";
  const message = options.message || "";
  const memoList = options.memoList || [];
  const singleMemo = options.singleMemo || null;

  let html = `
    <div class="memo-notice">
      <div class="memo-notice-label">
        ${escapeHtml(label)}
      </div>

      <div class="memo-notice-message">
        ${message}
      </div>
  `;

  // 1件のMemoを表示
  if (singleMemo) {
    html += createMemoInfoHtml(singleMemo.key, singleMemo.value);
  }

  // 複数のMemoを表示
  if (memoList.length > 0) {
    html += createMemoListHtml(memoList);
  }

  html += "</div>";

  const popupOptions = {
    title: options.title || "Memo app",
    html: html,
    confirmButtonText: options.confirmButtonText || "OK",
    allowOutsideClick: false,
    buttonsStyling: true,
  };

  // 確認Popupの場合
  if (options.showCancelButton) {
    popupOptions.showCancelButton = true;
    popupOptions.cancelButtonText = options.cancelButtonText || "Cancel";

    popupOptions.confirmButtonText = options.confirmButtonText || "確認する";
  }

  return Swal.fire(popupOptions);
}

// =========================================
// 5. テーブル更新
// =========================================

function refreshTable() {
  viewStorage();

  $("#table1").trigger("update");
  $("#table1").trigger("sorton", [[[1, 0]]]);
}

// =========================================
// 6. ページ読み込み時の処理
// =========================================

document.addEventListener(
  "DOMContentLoaded",
  function () {
    // LocalStorageが使えるか確認
    try {
      const testKey = "__memo_test__";

      localStorage.setItem(testKey, "test");
      localStorage.removeItem(testKey);
    } catch (error) {
      playErrorSound();

      showMemoPopup({
        label: "利用できません",
        message: "このブラウザではLocalStorageを使用できません。",
        confirmButtonText: "閉じる",
      });

      return;
    }

    // テーブルを表示
    viewStorage();

    // TableSorterを初期化
    $("#table1").tablesorter({
      sortList: [[1, 0]],
      headers: {
        0: { sorter: false },
        3: { sorter: false },
      },
    });

    // 各処理を登録
    saveLocalStorage();
    selectTable();
    delLocalStorage();
    allClearLocalStorage();

    // Event Delegation
    deleteOneMemo();
  },
  false
);

// =========================================
// 7. LocalStorageへの保存
// =========================================

function saveLocalStorage() {
  const save = document.getElementById("save");

  save.addEventListener(
    "click",
    function (e) {
      e.preventDefault();

      const key = document.getElementById("textKey").value;
      const value = document.getElementById("textMemo").value;

      // 入力チェック
      if (key.trim() === "" || value.trim() === "") {
        playErrorSound();

        showMemoPopup({
          label: "入力エラー",
          message:
            "KeyとMemoはどちらも必須です。<br>" +
            "入力内容を確認してください。",
          confirmButtonText: "確認",
        });

        return;
      }

      const memo = {
        key: key,
        value: value,
      };

      // 保存確認Popup
      showMemoPopup({
        label: "保存の確認",
        message: "次のMemoをLocalStorageに保存しますか？",
        singleMemo: memo,
        showCancelButton: true,
        confirmButtonText: "保存する",
        cancelButtonText: "キャンセル",
      }).then(function (result) {
        if (result.value !== true) {
          return;
        }

        try {
          localStorage.setItem(key, value);

          refreshTable();

          playSuccessSound();

          // 保存成功Popup
          showMemoPopup({
            label: "保存完了",
            message: "MemoをLocalStorageに保存しました。",
            singleMemo: memo,
            confirmButtonText: "OK",
          });

          clearInput();
        } catch (error) {
          playErrorSound();

          showMemoPopup({
            label: "保存エラー",
            message:
              "Memoを保存できませんでした。<br>" +
              "LocalStorageの容量を確認してください。",
            singleMemo: memo,
            confirmButtonText: "閉じる",
          });
        }
      });
    },
    false
  );
}

// =========================================
// 8. 選択されたMemoを削除
// =========================================

function delLocalStorage() {
  const del = document.getElementById("delete");

  del.addEventListener(
    "click",
    function (e) {
      e.preventDefault();

      const selectedKeys = getSelectedKeys();

      // 何も選択されていない場合
      if (selectedKeys.length === 0) {
        selectCheckBox("del");
        return;
      }

      // 削除前にMemoの内容を保存
      const memoList = getMemoSnapshots(selectedKeys);

      // 削除確認Popup
      showMemoPopup({
        label: "削除の確認",
        message:
          "選択されている " + selectedKeys.length + " 件のMemoを削除しますか？",
        memoList: memoList,
        showCancelButton: true,
        confirmButtonText: "削除する",
        cancelButtonText: "キャンセル",
      }).then(function (result) {
        if (result.value !== true) {
          return;
        }

        // 選択されたMemoを削除
        selectedKeys.forEach(function (key) {
          localStorage.removeItem(key);
        });

        refreshTable();

        playSuccessSound();

        // 削除成功Popup
        showMemoPopup({
          label: "削除完了",
          message: memoList.length + " 件のMemoを削除しました。",
          memoList: memoList,
          confirmButtonText: "OK",
        });

        clearInput();
      });
    },
    false
  );
}

// =========================================
// 9. 選択されているKeyを取得
// =========================================

function getSelectedKeys() {
  const checkedBoxes = document.querySelectorAll(
    'input[name="chkbox1"]:checked'
  );

  const selectedKeys = [];

  checkedBoxes.forEach(function (checkbox) {
    const tr = checkbox.closest("tr");

    if (tr && tr.dataset.key !== undefined) {
      selectedKeys.push(tr.dataset.key);
    }
  });

  // 重複Keyを除外
  return [...new Set(selectedKeys)];
}

// =========================================
// 10. LocalStorageからすべて削除
// =========================================

function allClearLocalStorage() {
  const allClear = document.getElementById("allClear");

  allClear.addEventListener(
    "click",
    function (e) {
      e.preventDefault();

      // 削除前のKeyを取得
      const allKeys = [];

      for (let i = 0; i < localStorage.length; i++) {
        allKeys.push(localStorage.key(i));
      }

      // 削除前にMemoの内容を保存
      const memoList = getMemoSnapshots(allKeys);

      // 削除確認Popup
      showMemoPopup({
        label: "全削除の確認",
        message:
          "LocalStorageのデータをすべて削除します。<br>" + "よろしいですか？",
        memoList: memoList,
        showCancelButton: true,
        confirmButtonText: "全て削除",
        cancelButtonText: "キャンセル",
      }).then(function (result) {
        if (result.value !== true) {
          return;
        }

        // LocalStorageをすべて削除
        localStorage.clear();

        refreshTable();

        playSuccessSound();

        // 削除成功Popup
        showMemoPopup({
          label: "全削除完了",
          message: memoList.length + " 件のデータを削除しました。",
          memoList: memoList,
          confirmButtonText: "OK",
        });

        clearInput();
      });
    },
    false
  );
}

// =========================================
// 11. テーブルからデータを選択
// =========================================

function selectCheckBox(mode) {
  const checkedBoxes = document.querySelectorAll(
    'input[name="chkbox1"]:checked'
  );

  const selectedRows = [];

  checkedBoxes.forEach(function (checkbox) {
    const tr = checkbox.closest("tr");

    if (tr) {
      selectedRows.push(tr);
    }
  });

  const count = selectedRows.length;

  // 選択ボタンの場合
  if (mode === "select") {
    if (count === 1) {
      const key = selectedRows[0].dataset.key;
      const value = localStorage.getItem(key) ?? "";

      document.getElementById("textKey").value = key;
      document.getElementById("textMemo").value = value;

      return count;
    }

    playErrorSound();

    showMemoPopup({
      label: "選択エラー",
      message: "編集するMemoを1つだけ選択してください。",
      confirmButtonText: "確認",
    });

    return count;
  }

  // 削除ボタンの場合
  if (mode === "del") {
    if (count >= 1) {
      return count;
    }

    playErrorSound();

    showMemoPopup({
      label: "選択エラー",
      message: "削除するMemoを1つ以上選択してください。",
      confirmButtonText: "確認",
    });

    return count;
  }

  return count;
}

// =========================================
// 12. データ選択ボタン
// =========================================

function selectTable() {
  const select = document.getElementById("select");

  select.addEventListener(
    "click",
    function (e) {
      e.preventDefault();

      selectCheckBox("select");
    },
    false
  );
}

// =========================================
// 13. Event Delegationによる1件削除
// =========================================

function deleteOneMemo() {
  const table1 = document.getElementById("table1");

  table1.addEventListener(
    "click",
    function (e) {
      // ごみ箱ボタンをクリックしたか確認
      const trash = e.target.closest(".trash");

      if (!trash || !table1.contains(trash)) {
        return;
      }

      e.preventDefault();

      const tr = trash.closest("tr");

      if (!tr) {
        return;
      }

      const key = tr.dataset.key;

      if (key === undefined) {
        return;
      }

      // 削除するMemoを取得
      const memo = {
        key: key,
        value: localStorage.getItem(key) ?? "",
      };

      // 削除確認Popup
      showMemoPopup({
        label: "削除の確認",
        message: "次のMemoを削除しますか？",
        singleMemo: memo,
        showCancelButton: true,
        confirmButtonText: "削除する",
        cancelButtonText: "キャンセル",
      }).then(function (result) {
        if (result.value !== true) {
          return;
        }

        // LocalStorageから削除
        localStorage.removeItem(key);

        refreshTable();

        playSuccessSound();

        // 削除成功Popup
        showMemoPopup({
          label: "削除完了",
          message: "次のMemoを削除しました。",
          singleMemo: memo,
          confirmButtonText: "OK",
        });

        // 入力欄のKeyが削除したKeyと同じ場合はクリア
        if (document.getElementById("textKey").value === key) {
          clearInput();
        }
      });
    },
    false
  );
}

// =========================================
// 14. LocalStorageからデータを取得してテーブルに表示
// =========================================

function viewStorage() {
  const list = document.getElementById("list");

  // テーブルを初期化
  while (list.rows[0]) {
    list.deleteRow(0);
  }

  // LocalStorageのデータを表示
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    const value = localStorage.getItem(key);

    const tr = document.createElement("tr");

    // Keyを行に保存
    tr.dataset.key = key;

    const td1 = document.createElement("td");
    const td2 = document.createElement("td");
    const td3 = document.createElement("td");
    const td4 = document.createElement("td");

    // 選択チェックボックス
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.name = "chkbox1";

    td1.appendChild(checkbox);

    // KeyとMemo
    td2.textContent = key;
    td3.textContent = value;

    // ごみ箱アイコン
    const trash = document.createElement("button");

    trash.type = "button";
    trash.className = "trash";
    trash.innerHTML = '<img src="img/trash.svg" alt="">';
    trash.title = "このメモを削除";
    trash.setAttribute("aria-label", "このメモを削除");

    td4.appendChild(trash);

    // 行に追加
    tr.appendChild(td1);
    tr.appendChild(td2);
    tr.appendChild(td3);
    tr.appendChild(td4);

    list.appendChild(tr);
  }
}
