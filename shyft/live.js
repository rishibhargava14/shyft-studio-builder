// Runs on the published site: open/closed status (India time) and a WhatsApp order list.
module.exports=function(phone,hours){
 var m=hours.match(/(\d+)(?::(\d+))?\s*(am|pm)\D+?(\d+)(?::(\d+))?\s*(am|pm)/i),el=document.getElementById('live');
 if(m&&el){var t=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kolkata'})),h=t.getHours()+t.getMinutes()/60,d=t.getDay();
  var a=m[1]%12+(m[2]||0)/60+(/pm/i.test(m[3])?12:0),b=m[4]%12+(m[5]||0)/60+(/pm/i.test(m[6])?12:0);
  var day=!(/Mon.Sat/.test(hours)&&d===0)&&!(/Mon.Fri/.test(hours)&&(d===0||d===6));
  el.textContent=day&&h>=a&&h<b?'● Open now, till '+m[4]+(m[5]?':'+m[5]:'')+' '+m[6]:'○ Closed now. Hours: '+hours}
 var list={},bar=document.getElementById('cart');
 document.querySelectorAll('[data-add]').forEach(function(x){x.onclick=function(){
  var k=x.dataset.add;list[k]=list[k]||{q:0,p:+x.dataset.price||0};list[k].q++;x.textContent='Added ('+list[k].q+')';
  var n=0,sum=0,all=true,lines=[];for(var i in list){n+=list[i].q;sum+=list[i].q*list[i].p;if(!list[i].p)all=false;lines.push(list[i].q+' x '+i)}
  var total=all?' · ₹'+sum:'';bar.hidden=false;bar.textContent='Send '+n+' item(s)'+total+' on WhatsApp';
  bar.href='https://wa.me/91'+phone+'?text='+encodeURIComponent('Hi, I would like:\n'+lines.join('\n')+(all?'\nTotal: ₹'+sum:''))}})};
