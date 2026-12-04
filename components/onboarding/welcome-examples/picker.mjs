"use client";
import React, {useRef, useState} from "react";
import {domains} from "./catalog.mjs";

const h=React.createElement;
// Pass readQuestion and onSelect from the form where possible. The ID adapter also
// supports existing uncontrolled or React-controlled forms without submitting.
function field(id) { return typeof document === "undefined" ? null : document.getElementById(id); }
function writeField(id, value) {
  const el=field(id);
  if (!el || el.tagName!=="TEXTAREA") return false;
  const w=el.ownerDocument.defaultView;
  Object.getOwnPropertyDescriptor(w.HTMLTextAreaElement.prototype,"value").set.call(el,value);
  el.dispatchEvent(new w.Event("input", {bubbles:true}));
  return true;
}

export function WelcomeResearchExamples({inputId="research-question", readQuestion, onSelect, onExampleEvent, className, introClassName}) {
  const next=useRef(new Map()), inserted=useRef(null), buttons=useRef(new Map());
  const [selected,setSelected]=useState(null), [pending,setPending]=useState(null);
  const [announcement,setAnnouncement]=useState("");
  const read=()=>readQuestion?readQuestion():field(inputId)?.value;
  const returnFocus=id=>buttons.current.get(id)?.focus();
  function apply(domain,index,restoreFocus=false) {
    const item=domain.questions[index];
    if (onSelect) onSelect(item.text);
    else if (!writeField(inputId,item.text)) return;
    inserted.current=item.text;
    next.current.set(domain.id,(index+1)%domain.questions.length);
    setSelected({domain,index});setPending(null);
    setAnnouncement(domain.label+" · Question "+(index+1)+" of "+domain.questions.length);
    try { onExampleEvent?.({example_id:domain.id,surface:"app_welcome"}); } catch { /* optional */ }
    if (restoreFocus) returnFocus(domain.id);
  }
  function pick(domain) {
    const index=next.current.get(domain.id)??0, current=read();
    if (typeof current!=="string") return;
    if (current.trim() && current!==inserted.current) {setPending({domain,index});return;}
    apply(domain,index);
  }
  const item=selected?.domain.questions[selected.index];
  return h("div",{className,role:"group","aria-label":"Suggested research questions"},
    h("p",{className:introClassName},"Try a research question. Select a domain again for another example."),
    h("ul",null,...domains.map(d=>h("li",{key:d.id},h("button",{
      type:"button","aria-controls":inputId,ref:b=>{if(b)buttons.current.set(d.id,b);else buttons.current.delete(d.id);},
      onClick:()=>pick(d)
    },d.label)))),
    h("div",{role:"status","aria-live":"polite","aria-atomic":"true"},announcement),
    item && h("a",{href:item.paper.url,target:"_blank",rel:"noopener noreferrer",
      "aria-label":"Read the paper behind this example: "+item.paper.title}, "Read the paper behind this example ↗"),
    pending && h("div",{role:"group","aria-label":"Replace current draft"},
      h("p",{role:"status"},"Replace your draft with this example? ",h("q",null,pending.domain.questions[pending.index].text)),
      h("button",{type:"button",onClick:()=>apply(pending.domain,pending.index,true)},"Replace question"),
      h("button",{type:"button",onClick:()=>{setPending(null);returnFocus(pending.domain.id);}},"Keep my question")
    )
  );
}
