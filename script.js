console.log("script.js loaded");

document.getElementById("generateBtn").addEventListener("click", async () => {
  const title = document.getElementById("title").value.trim();
  const keywords = document.getElementById("keywords").value.trim();
  const platform = document.getElementById("platform").value;

  if (!title || !keywords) {
    return showMessage("Please fill in both Title and Keywords.");
  }

  toggleLoading(true);

  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, keywords, platform })
    });

    if (!res.ok) {
      const t = await res.text();
      throw new Error("API failed: " + t);
    }

    const data = await res.json();

    document.getElementById("tagsResult").textContent = data.tags || "—";
    document.getElementById("hashtagsResult").textContent = data.hashtags || "—";
    document.getElementById("descriptionResult").textContent = data.description || "—";
    document.getElementById("outputSection").classList.remove("hidden");
  } catch (e) {
    showMessage(e.message || "Unknown error");
  } finally {
    toggleLoading(false);
  }
});

document.getElementById("copyTagsBtn").addEventListener("click", () => copyToClipboard("tagsResult"));
document.getElementById("copyHashtagsBtn").addEventListener("click", () => copyToClipboard("hashtagsResult"));
document.getElementById("copyDescBtn").addEventListener("click", () => copyToClipboard("descriptionResult"));

function toggleLoading(isLoading) {
  document.getElementById("btnText").classList.toggle("hidden", isLoading);
  document.getElementById("loadingSpinner").classList.toggle("hidden", !isLoading);
}

function showMessage(msg) {
  const el = document.getElementById("messageBox");
  el.textContent = msg;
  el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 3000);
}

async function copyToClipboard(id) {
  const text = document.getElementById(id).textContent;
  try {
    await navigator.clipboard.writeText(text);
    showMessage("Copied!");
  } catch {
    showMessage("Copy failed");
  }
}
