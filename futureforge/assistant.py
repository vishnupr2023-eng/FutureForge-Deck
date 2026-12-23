"""FutureForge Desktop Assistant. Python 3.10+ and Tk. No automatic screen access."""
import base64
import datetime
import json
import os
import threading
from pathlib import Path
from urllib import request
from collector import NoRedirect

PROVIDERS = {
    "OpenAI": ("https://api.openai.com/v1/chat/completions", "OPENAI_API_KEY"),
    "Claude": ("https://api.anthropic.com/v1/chat/completions", "ANTHROPIC_API_KEY"),
    "Gemini": ("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", "GEMINI_API_KEY"),
}
SAFE = set("media clock weather forecast github quotas sessions timer pomodoro calendar gpu battery checklist worldclock analog meters codexbar websites stopwatch audio-meter onair meeting-timer".split())


def layout(answer):
    names = json.loads(answer.removeprefix("```json").removeprefix("```").removesuffix("```").strip())
    if not isinstance(names, list) or not 1 <= len(names) <= 4 or not all(isinstance(x, str) and x in SAFE for x in names):
        raise ValueError("Unexpected dashboard format")
    w, h = (12 if len(names) == 1 else 6), (6 if len(names) <= 2 else 3)
    widgets = [dict(id=f"widget-{i}", type=k, x=(i%2)*w, y=(i//2)*h, w=w, h=h, options={}) for i,k in enumerate(names)]
    return dict(phonebox="pages", version=1, exported=datetime.datetime.now(datetime.timezone.utc).isoformat(),
                pages=[dict(id="futureforge-ai", title="FutureForge", enabled=True, widgets=widgets)])


def ask(provider, model, question, image=None, build=False):
    url, key = PROVIDERS[provider]
    if build:
        question = ("Return only a JSON array of one to four widget names chosen from " +
                    ", ".join(sorted(SAFE)) + ". Design a desk panel for this request. " + question)
    content = [{"type": "text", "text": question}]
    if image:
        path = Path(image)
        if path.stat().st_size > 4_000_000:
            raise ValueError("Select a screenshot smaller than 4 MB")
        data = path.read_bytes()
        kind = "png" if data.startswith(b"\x89PNG") else "jpeg" if data.startswith(b"\xff\xd8") else None
        if not kind:
            raise ValueError("PNG or JPEG required")
        content.append({"type":"image_url", "image_url":{"url":"data:image/"+kind+";base64,"+base64.b64encode(data).decode()}})
    payload = {"model":model,"messages":[{"role":"user","content":content}]}
    req = request.Request(url, json.dumps(payload).encode(), {"Content-Type":"application/json","Authorization":"Bearer "+os.environ[key]})
    with request.build_opener(NoRedirect()).open(req,timeout=90) as response:
        result = json.loads(response.read(4_000_000))
    answer = result["choices"][0]["message"]["content"].strip()
    return (layout(answer) if build else answer), result.get("usage",{})


def main():
    import tkinter as tk
    from tkinter import ttk, filedialog, messagebox
    import queue
    app=tk.Tk()
    app.title("FutureForge Deck • Desktop assistant")
    app.geometry("720x680")
    view=ttk.Frame(app,padding=18)
    view.pack(fill="both",expand=True)
    ttk.Label(view,text="FutureForge  /  Assistant",font=("Arial",20,"bold")).pack(anchor="w")
    provider=ttk.Combobox(view,values=list(PROVIDERS),state="readonly")
    provider.current(0)
    provider.pack(fill="x",pady=8)
    ttk.Label(view,text="API model ID for the selected provider").pack(anchor="w")
    model=ttk.Entry(view)
    model.pack(fill="x")
    ttk.Label(view,text="Question, dashboard description or routine to plan").pack(anchor="w",pady=6)
    prompt=tk.Text(view,height=5,wrap="word")
    prompt.pack(fill="x")
    image=tk.StringVar()
    def attach():
        image.set(filedialog.askopenfilename(filetypes=[("Screenshot","*.png *.jpg *.jpeg")]))
    ttk.Button(view,text="Choose screenshot (optional)",command=attach).pack(anchor="w")
    ttk.Label(view,textvariable=image,wraplength=620).pack(anchor="w")
    ttk.Button(view,text="Clear attachment",command=lambda:image.set("")).pack(anchor="w")
    bar=ttk.Frame(view)
    bar.pack(fill="x",pady=8)
    output=tk.Text(view,wrap="word",height=10)
    output.pack(fill="both",expand=True)
    status=tk.StringVar(value="Only the text and selected attachment are sent. API charges may apply.")
    ttk.Label(view,textvariable=status,wraplength=650).pack(fill="x")
    messages=queue.Queue()
    def start(mode):
        p,m,q,img=provider.get(),model.get().strip(),prompt.get("1.0","end").strip(),image.get()
        key=PROVIDERS[p][1]
        if not os.getenv(key) or not m or not q:
            return status.set("Set "+key+" on this PC, enter a model ID and write your request.")
        if not messagebox.askyesno("Send request",f"Send the prompt and {img or 'no image'} to {p} using {m}? API charges may apply."):
            return
        if mode=="Routine":
            q="Draft a manual, reversible desktop automation plan. No executable code. "+q
        for b in bar.winfo_children():
            b.configure(state="disabled")
        status.set("Waiting for "+p)
        def run():
            try:
                messages.put(ask(p,m,q,img,mode=="Dashboard"))
            except Exception as exc:
                messages.put((None,type(exc).__name__))
        threading.Thread(target=run,daemon=True).start()
    def poll():
        if not messages.empty():
            data,usage=messages.get()
            for b in bar.winfo_children():
                b.configure(state="normal")
            if data is None:
                status.set("Request failed ("+usage+"). Check key, model, image and network.")
            else:
                output.delete("1.0","end")
                output.insert("1.0",data if isinstance(data,str) else json.dumps(data,indent=2))
                status.set("Tokens for this request: "+str(usage.get("total_tokens","unavailable")))
                if isinstance(data,dict):
                    path=filedialog.asksaveasfilename(defaultextension=".json",initialfile="FutureForge-page.json")
                    if path:
                        Path(path).write_text(json.dumps(data,indent=2),encoding="utf-8")
                        status.set("Import the saved JSON in desktop Settings → Pages, then save.")
        app.after(150,poll)
    for mode in ("Ask","Dashboard","Routine"):
        ttk.Button(bar,text=mode,command=lambda mode=mode:start(mode)).pack(side="left",padx=3)
    poll()
    app.mainloop()


if __name__=="__main__":
    main()
