const form = document.getElementById("form");
const input = document.getElementById("url");
const message = document.getElementById("message");
const list = document.getElementById("list");

const videos = [];   // 追加した動画ID
let current = -1;    // 再生中の番号
let playing = false; // 連続再生中かどうか
let ytPlayer = null;
let ready = false;
let wantedId = null;

// リンクから動画ID（11文字）を取り出す
function getVideoId(text) {
  try {
    const url = new URL(text.startsWith("http") ? text : "https://" + text);
    const host = url.hostname.replace(/^(www\.|m\.)/, "");
    const parts = url.pathname.split("/");
    let id = null;

    if (host === "youtu.be") {
      id = parts[1];
    } else if (host === "youtube.com") {
      if (url.pathname === "/watch") {
        id = url.searchParams.get("v");
      } else if (["shorts", "embed", "live"].includes(parts[1])) {
        id = parts[2];
      }
    }

    return /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

// 入力欄から動画IDを読み取る
function readInput() {
  const id = getVideoId(input.value.trim());
  message.textContent = id ? "" : "正しいYouTubeのリンクを入力してください。";
  return id;
}

// 動画を再生する
function show(id) {
  if (!window.YT || !window.YT.Player) {
    message.textContent = "読み込み中です。少し待ってからもう一度押してください。";
    return;
  }
  wantedId = id;

  if (!ytPlayer) {
    ytPlayer = new YT.Player("player", {
      videoId: id,
      events: {
        onReady: () => {
          ready = true;
          ytPlayer.loadVideoById(wantedId);
        },
        onStateChange: (event) => {
          if (event.data === YT.PlayerState.ENDED && playing) playNext();
        },
        onError: () => {
          message.textContent = "この動画は再生できません。";
          if (playing) playNext();
        }
      }
    });
  } else if (ready) {
    ytPlayer.loadVideoById(id);
  }
}

// リストの次の動画を再生する
function playNext() {
  if (current + 1 >= videos.length) {
    playing = false;
    current = -1;
  } else {
    current++;
    show(videos[current]);
  }
  render();
}

// リストを画面に表示する
function render() {
  list.innerHTML = "";

  videos.forEach((id, i) => {
    const item = document.createElement("li");
    item.textContent = "https://youtu.be/" + id;
    if (i === current) item.className = "now";

    const remove = document.createElement("button");
    remove.textContent = "削除";
    remove.addEventListener("click", () => {
      videos.splice(i, 1);
      if (i <= current) current--;
      render();
    });

    item.appendChild(remove);
    list.appendChild(item);
  });
}

// 「再生」：1本だけ再生
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const id = readInput();
  if (!id) return;
  playing = false;
  current = -1;
  show(id);
  render();
});

// 「リストに追加」
document.getElementById("add").addEventListener("click", () => {
  const id = readInput();
  if (!id) return;
  videos.push(id);
  input.value = "";
  render();
});

// 「連続再生」：最初から順番に再生
document.getElementById("playAll").addEventListener("click", () => {
  if (videos.length === 0) {
    message.textContent = "先に動画をリストに追加してください。";
    return;
  }
  message.textContent = "";
  playing = true;
  current = -1;
  playNext();
});

// 「次へ」
document.getElementById("next").addEventListener("click", () => {
  if (playing) playNext();
});