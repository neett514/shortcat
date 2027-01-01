const form = document.getElementById("form");
const input = document.getElementById("url");
const message = document.getElementById("message");
const player = document.getElementById("player");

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

form.addEventListener("submit", (event) => {
  event.preventDefault();
  player.innerHTML = "";
  message.textContent = "";

  const id = getVideoId(input.value.trim());
  if (!id) {
    message.textContent = "正しいYouTubeのリンクを入力してください。";
    return;
  }

  const iframe = document.createElement("iframe");
  iframe.src = "https://www.youtube.com/embed/" + id;
  iframe.title = "YouTube動画";
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  iframe.allow = "autoplay; encrypted-media; picture-in-picture";
  iframe.allowFullscreen = true;
  player.appendChild(iframe);
});