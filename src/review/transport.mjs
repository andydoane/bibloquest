// Local Studio: same-origin loopback requests only.
export const requestReview=(operation,data)=>fetch('/api/'+operation,{method:'POST',headers:{'Content-Type':'application/json','X-Bibloquest-Review':'1'},body:JSON.stringify(data)});
