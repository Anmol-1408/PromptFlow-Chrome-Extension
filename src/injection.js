window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  if (event.data.type !== "PROMPTFLOW_INJECT_WORKFLOW") return;

  const workflowJson = event.data.workflow;

  // Retry injection until store or canvas is ready
  const tryInjection = () => {
    const nuxt = window.$nuxt;
    const store = nuxt?.$store;
    const canvas = document.querySelector(".n8n-canvas");

    if (store) {
      try {
        store.commit("workflows/setWorkflow", workflowJson);
        const event = new CustomEvent("workflow:updated", { detail: workflowJson });
        document.dispatchEvent(event);
        console.log("Workflow injected via store!");
        window.postMessage({ type: "PROMPTFLOW_INJECTION_STATUS", success: true, method: "store" }, "*");
        return;
      } catch (err) {
        console.warn("Store injection failed, falling back to paste", err);
      }
    }

    if (canvas) {
      try {
        canvas.focus();
        const pasteEvent = new ClipboardEvent("paste", {
          clipboardData: new DataTransfer(),
          bubbles: true,
          cancelable: true,
        });
        pasteEvent.clipboardData.setData("application/json", JSON.stringify(workflowJson));
        canvas.dispatchEvent(pasteEvent);
        console.log("Workflow injected via canvas paste!");
        window.postMessage({ type: "PROMPTFLOW_INJECTION_STATUS", success: true, method: "paste" }, "*");
        return;
      } catch (err) {
        console.warn("Canvas paste failed", err);
      }
    }

    // Retry after delay if neither method worked
    setTimeout(tryInjection, 500);
  };

  tryInjection();
});
