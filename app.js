(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const state = { mode: "compress", files: [], outputBlob: null, outputName: "" };

  const els = {
    compressTab: $("compressTab"), extractTab: $("extractTab"),
    fileInput: $("fileInput"), folderInput: $("folderInput"),
    dropzone: $("dropzone"), browseButton: $("browseButton"),
    chooseFiles: $("chooseFiles"), chooseFolder: $("chooseFolder"),
    dropActions: $("dropActions"), selectedArea: $("selectedArea"),
    fileList: $("fileList"), fileCount: $("fileCount"), totalSize: $("totalSize"),
    clearButton: $("clearButton"), compressionLevel: $("compressionLevel"),
    settingsRow: $("settingsRow"), actionButton: $("actionButton"),
    actionLabel: $("actionLabel"), resultBox: $("resultBox"),
    downloadButton: $("downloadButton"), progressWrap: $("progressWrap"),
    progressBar: $("progressBar"), progressPercent: $("progressPercent"),
    progressLabel: $("progressLabel"), toast: $("toast")
  };

  const formatBytes = (bytes) => {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
    const units = ["B", "KB", "MB", "GB", "TB"];
    const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    return `${(bytes / (1024 ** index)).toFixed(index === 0 ? 0 : 2)} ${units[index]}`;
  };

  const safeName = (name) => name.replace(/[\\/:*?"<>|]/g, "_");
  const extension = (name) => {
    const ext = name.includes(".") ? name.split(".").pop().slice(0, 5) : "FILE";
    return ext.toUpperCase();
  };

  function toast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => els.toast.classList.remove("show"), 2600);
  }

  function setProgress(percent, label) {
    els.progressWrap.classList.remove("hidden");
    els.progressBar.style.width = `${percent}%`;
    els.progressPercent.textContent = `${Math.round(percent)}%`;
    els.progressLabel.textContent = label;
  }

  function resetResult() {
    state.outputBlob = null;
    state.outputName = "";
    els.resultBox.classList.add("hidden");
    els.progressWrap.classList.add("hidden");
    els.progressBar.style.width = "0%";
  }

  function setMode(mode) {
    state.mode = mode;
    state.files = [];
    resetResult();
    renderFiles();
    const compress = mode === "compress";
    els.compressTab.classList.toggle("active", compress);
    els.extractTab.classList.toggle("active", !compress);
    els.compressTab.setAttribute("aria-selected", String(compress));
    els.extractTab.setAttribute("aria-selected", String(!compress));
    $("modeKicker").textContent = compress ? "CREATE ARCHIVE" : "EXTRACT ARCHIVE";
    $("panelTitle").textContent = compress ? "Gom tệp thành một ZIP" : "Mở nội dung tệp ZIP";
    $("panelDescription").textContent = compress ? "Chọn một hoặc nhiều tệp, hoặc chọn cả thư mục." : "Chọn một file ZIP để xem và tải các tệp bên trong.";
    $("fileSymbol").textContent = compress ? "ZIP" : "UNZIP";
    $("dropTitle").textContent = compress ? "Thả tệp của bạn vào đây" : "Thả file ZIP vào đây";
    $("dropSub").innerHTML = 'hoặc <button class="text-button" id="browseButton" type="button">chọn tệp từ thiết bị</button>';
    $("formatNote").textContent = compress ? "Hỗ trợ mọi loại tệp · Tạo tệp ZIP" : "Chỉ hỗ trợ tệp .zip";
    $("uploadIcon").innerHTML = compress
      ? '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M4 16.5v2A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v12m0 0 4.5-4.5M12 16l-4.5-4.5M4 7.5v-2A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v2" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    els.settingsRow.classList.toggle("hidden", !compress);
    els.chooseFolder.classList.toggle("hidden", !compress);
    els.actionLabel.textContent = compress ? "Nén thành ZIP" : "Giải nén ZIP";
    els.fileInput.accept = "";
    els.fileInput.multiple = true;
    els.actionButton.disabled = true;
    bindBrowseButton();
    els.fileInput.value = "";
    els.folderInput.value = "";
  }

  function bindBrowseButton() {
    const button = $("browseButton");
    if (button) button.addEventListener("click", () => els.fileInput.click());
  }

  function addFiles(fileList) {
    const incoming = Array.from(fileList || []);
    if (state.mode === "extract") {
      const zipFiles = incoming.filter(file => /\.zip$/i.test(file.name));
      if (zipFiles.length !== incoming.length) toast("Chế độ giải nén chỉ nhận file .zip.");
      state.files = zipFiles.slice(0, 1);
    } else {
      const known = new Set(state.files.map(file => `${file.name}:${file.size}:${file.lastModified}`));
      for (const file of incoming) {
        const key = `${file.name}:${file.size}:${file.lastModified}`;
        if (!known.has(key)) {
          state.files.push(file);
          known.add(key);
        }
      }
    }
    resetResult();
    renderFiles();
  }

  function renderFiles() {
    const files = state.files;
    els.selectedArea.classList.toggle("hidden", files.length === 0);
    els.dropActions.classList.toggle("hidden", files.length > 0);
    els.fileCount.textContent = `${files.length} tệp`;
    els.totalSize.textContent = formatBytes(files.reduce((sum, file) => sum + file.size, 0));
    els.fileList.innerHTML = "";
    files.slice(0, 100).forEach(file => {
      const row = document.createElement("div");
      row.className = "file-row";
      const type = document.createElement("div");
      type.className = "file-type";
      type.textContent = extension(file.name).slice(0, 4);
      const info = document.createElement("div");
      info.className = "file-info";
      const name = document.createElement("div");
      name.className = "file-name";
      name.textContent = file.name;
      const path = document.createElement("div");
      path.className = "file-path";
      path.textContent = file.webkitRelativePath || file.name;
      const size = document.createElement("div");
      size.className = "file-size";
      size.textContent = formatBytes(file.size);
      info.append(name, path);
      row.append(type, info, size);
      els.fileList.append(row);
    });
    if (files.length > 100) {
      const more = document.createElement("div");
      more.className = "file-row file-size";
      more.textContent = `Còn ${files.length - 100} tệp khác`;
      els.fileList.append(more);
    }
    els.actionButton.disabled = files.length === 0;
    els.actionLabel.textContent = state.mode === "compress" ? "Nén thành ZIP" : "Giải nén ZIP";
  }

  async function compressFiles() {
    if (!window.JSZip) throw new Error("Thư viện ZIP chưa tải xong. Hãy kiểm tra kết nối Internet rồi tải lại trang.");
    const zip = new JSZip();
    for (const file of state.files) {
      const relative = file.webkitRelativePath || file.name;
      zip.file(safeName(relative), file);
    }
    const level = Number(els.compressionLevel.value);
    const blob = await zip.generateAsync({
      type: "blob",
      compression: "DEFLATE",
      compressionOptions: { level },
      streamFiles: true
    }, metadata => setProgress(metadata.percent, "Đang tạo tệp ZIP…"));
    return { blob, name: `mysk-archive-${new Date().toISOString().slice(0,10)}.zip` };
  }

  async function extractZip() {
    if (!window.JSZip) throw new Error("Thư viện ZIP chưa tải xong. Hãy kiểm tra kết nối Internet rồi tải lại trang.");
    const zipFile = state.files[0];
    const zip = await JSZip.loadAsync(zipFile, { checkCRC32: false });
    const entries = Object.values(zip.files).filter(entry => !entry.dir);
    if (!entries.length) throw new Error("File ZIP không chứa tệp để giải nén.");
    const output = new JSZip();
    let completed = 0;
    for (const entry of entries) {
      const data = await entry.async("uint8array");
      output.file(entry.name, data);
      completed++;
      setProgress((completed / entries.length) * 100, `Đang đọc tệp ${completed}/${entries.length}…`);
    }
    const blob = await output.generateAsync({ type: "blob", compression: "STORE" },
      metadata => setProgress(metadata.percent, "Đang đóng gói kết quả…"));
    const base = safeName(zipFile.name.replace(/\.zip$/i, "")) || "extracted-files";
    return { blob, name: `${base}-extracted.zip`, count: entries.length };
  }

  els.compressTab.addEventListener("click", () => setMode("compress"));
  els.extractTab.addEventListener("click", () => setMode("extract"));
  els.chooseFiles.addEventListener("click", () => els.fileInput.click());
  els.browseButton.addEventListener("click", () => els.fileInput.click());
  els.chooseFolder.addEventListener("click", () => els.folderInput.click());
  els.fileInput.addEventListener("change", event => addFiles(event.target.files));
  els.folderInput.addEventListener("change", event => addFiles(event.target.files));
  els.clearButton.addEventListener("click", () => {
    state.files = [];
    resetResult();
    renderFiles();
    els.fileInput.value = "";
    els.folderInput.value = "";
  });

  ["dragenter", "dragover"].forEach(type => els.dropzone.addEventListener(type, event => {
    event.preventDefault();
    els.dropzone.classList.add("dragover");
  }));
  ["dragleave", "drop"].forEach(type => els.dropzone.addEventListener(type, event => {
    event.preventDefault();
    els.dropzone.classList.remove("dragover");
  }));
  els.dropzone.addEventListener("drop", event => addFiles(event.dataTransfer.files));
  els.dropzone.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      if (event.target === els.dropzone) {
        event.preventDefault();
        els.fileInput.click();
      }
    }
  });

  els.actionButton.addEventListener("click", async () => {
    if (!state.files.length) return;
    els.actionButton.disabled = true;
    els.resultBox.classList.add("hidden");
    setProgress(0, "Đang chuẩn bị…");
    try {
      const result = state.mode === "compress" ? await compressFiles() : await extractZip();
      state.outputBlob = result.blob;
      state.outputName = result.name;
      const originalSize = state.files.reduce((sum, file) => sum + file.size, 0);
      $("resultTitle").textContent = state.mode === "compress" ? "Đã tạo file ZIP!" : "Đã giải nén nội dung!";
      $("resultMessage").textContent = state.mode === "compress"
        ? `${formatBytes(originalSize)} → ${formatBytes(result.blob.size)}`
        : `${result.count} tệp đã được đóng gói lại · ${formatBytes(result.blob.size)}`;
      els.resultBox.classList.remove("hidden");
      setProgress(100, "Hoàn tất");
      toast("Xử lý hoàn tất. Bạn có thể tải kết quả.");
    } catch (error) {
      console.error(error);
      toast(error.message || "Đã xảy ra lỗi khi xử lý tệp.");
      els.progressWrap.classList.add("hidden");
    } finally {
      els.actionButton.disabled = false;
    }
  });

  els.downloadButton.addEventListener("click", () => {
    if (!state.outputBlob) return;
    const url = URL.createObjectURL(state.outputBlob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = state.outputName;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  });

  bindBrowseButton();
})();