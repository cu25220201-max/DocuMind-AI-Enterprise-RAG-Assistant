const fileInput = document.getElementById("pdfFile");
const uploadStatus = document.getElementById("uploadStatus");
const documentsList = document.getElementById("documentsList");
const chatForm = document.getElementById("chatForm");
const questionInput = document.getElementById("question");
const messages = document.getElementById("chatMessages");
const sendButton = document.getElementById("sendButton");

async function loadDocuments() {
  try {
    const response = await fetch("/api/documents");
    const data = await response.json();
    documentsList.innerHTML = "";
    if (!data.documents.length) {
      documentsList.innerHTML = '<li class="muted">No documents indexed yet.</li>';
      return;
    }
    data.documents.forEach(name => {
      const li = document.createElement("li");
      li.textContent = name;
      documentsList.appendChild(li);
    });
  } catch {
    documentsList.innerHTML = '<li class="muted">Could not load documents.</li>';
  }
}

fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  if (!file) return;
  const formData = new FormData();
  formData.append("file", file);
  uploadStatus.textContent = "Uploading and indexing...";
  try {
    const response = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Upload failed.");
    uploadStatus.textContent = `✓ ${data.filename} · ${data.pages_indexed} pages indexed`;
    await loadDocuments();
  } catch (error) {
    uploadStatus.textContent = `Error: ${error.message}`;
  } finally {
    fileInput.value = "";
  }
});

function addQuestion(text) {
  const welcome = messages.querySelector(".welcome");
  if (welcome) welcome.remove();
  const wrapper = document.createElement("div");
  wrapper.className = "message";
  const bubble = document.createElement("div");
  bubble.className = "question-bubble";
  bubble.textContent = text;
  wrapper.appendChild(bubble);
  messages.appendChild(wrapper);
  messages.scrollTop = messages.scrollHeight;
  return wrapper;
}

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const question = questionInput.value.trim();
  if (!question) return;
  const wrapper = addQuestion(question);
  questionInput.value = "";
  sendButton.disabled = true;
  sendButton.textContent = "Thinking...";
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.detail || "Chat request failed.");
    const answer = document.createElement("div");
    answer.className = "answer-bubble";
    const label = document.createElement("div");
    label.className = "answer-label";
    label.textContent = "DOCUMIND ANSWER";
    const text = document.createElement("div");
    text.textContent = data.answer;
    answer.append(label, text);

    if (data.sources && data.sources.length) {
      const sourceBox = document.createElement("div");
      sourceBox.className = "sources";
      const heading = document.createElement("strong");
      heading.textContent = "Sources";
      sourceBox.appendChild(heading);
      data.sources.forEach(source => {
        const item = document.createElement("div");
        item.className = "source-item";
        const title = document.createElement("b");
        title.textContent = `${source.filename} · Page ${source.page ?? "N/A"}`;
        const excerpt = document.createElement("p");
        excerpt.textContent = source.excerpt;
        item.append(title, excerpt);
        sourceBox.appendChild(item);
      });
      answer.appendChild(sourceBox);
    }
    wrapper.appendChild(answer);
  } catch (error) {
    const answer = document.createElement("div");
    answer.className = "answer-bubble";
    answer.textContent = `Error: ${error.message}`;
    wrapper.appendChild(answer);
  } finally {
    sendButton.disabled = false;
    sendButton.textContent = "Send ↗";
    messages.scrollTop = messages.scrollHeight;
  }
});

document.querySelectorAll(".suggestion").forEach(button => {
  button.addEventListener("click", () => {
    questionInput.value = button.textContent;
    questionInput.focus();
  });
});
document.getElementById("refreshDocs").addEventListener("click", loadDocuments);
loadDocuments();
