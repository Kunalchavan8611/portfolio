// The "Work with me" form. ENDPOINT is the web app address of the Google Apps Script behind the lead sheet.
// While it is empty, the form stays hidden and the booking button shows instead.
const ENDPOINT = "https://script.google.com/macros/s/AKfycbw-U1pyV9Da7LThk28mMMDPbDqNo7n8rGZhSv0bJl2xWPCyL2lBIMfUT36y27_x8oS5/exec";
{
const form = document.getElementById("lead"), send = document.getElementById("send"), note = document.getElementById("sent");
// Same id until something is retyped, so a double click saves once and a correction saves again.
const fresh = () => Date.now().toString(36) + Math.random().toString(36).slice(2);
let id = fresh();
form.addEventListener("input", () => { id = fresh(); });
if (ENDPOINT) {
  form.hidden = false;
  document.getElementById("book").hidden = true;
  const top = document.querySelector(".hire");
  top.href = "#contact"; top.removeAttribute("target");
}
const entry = () => new URLSearchParams([...new FormData(form), ["id", id]]);
send.addEventListener("click", async e => {
  if (!form.reportValidity()) return e.preventDefault();
  e.preventDefault();
  if (send.dataset.busy) return;
  send.dataset.busy = "1";
  note.textContent = "Sending…";
  try {
    const res = await fetch(ENDPOINT, { method: "POST", body: entry() });
    if (!(await res.json()).ok) throw new Error("refused");
    note.textContent = "Thanks, I got your message. I’ll reply by email.";
    form.reset();
  } catch {
    note.textContent = "That didn’t send. Please try again, or book a call below.";
  }
  delete send.dataset.busy;
});
form.addEventListener("submit", e => { e.preventDefault(); send.click(); });
}
