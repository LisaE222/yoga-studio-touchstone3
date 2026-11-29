'use strict';
const classes = [
 {id:'beginner',name:'Beginner Yoga',description:'Learn foundational poses and breathing techniques.'},
 {id:'vinyasa',name:'Vinyasa Yoga',description:'Connect movement and breath through flowing sequences.'},
 {id:'restorative',name:'Restorative Yoga',description:'Explore gentle poses and relaxation techniques.'},
 {id:'workshop',name:'Wellness Workshop',description:'Explore meditation, breathing and mindful movement.'}
];
const goals = [
 {id:'learn',label:'Learn the basics',classId:'beginner'},
 {id:'move',label:'Build an active practice',classId:'vinyasa'},
 {id:'relax',label:'Relax and reduce stress',classId:'restorative'},
 {id:'connect',label:'Explore mindfulness',classId:'workshop'}
];
function readSaved(key) { try { return localStorage.getItem(key) || ''; } catch { return ''; } }
function save(key,value) { try { if(value) localStorage.setItem(key,value); else localStorage.removeItem(key); return true; } catch { return false; } }
function initSelector() {
 const select=document.querySelector('#yoga-goal'); if(!select) return;
 const result=document.querySelector('#recommendation');
 const status=document.querySelector('#preference-status');
 goals.forEach(goal=>select.add(new Option(goal.label,goal.id)));
 function render(restored=false) {
  const goal=goals.find(item=>item.id===select.value);
  result.replaceChildren(); status.textContent='';
  if(!goal) { result.textContent='Choose a goal to see a recommendation.'; return; }
  const choice=classes.find(item=>item.id===goal.classId);
  const heading=document.createElement('h3'); heading.textContent=choice.name;
  const description=document.createElement('p'); description.textContent=choice.description;
  const link=document.createElement('a'); link.href='contact.html?interest='+choice.id; link.textContent='Ask about this class';
  result.append(heading,description,link);
  if(restored) status.textContent='Your saved goal has been restored.';
  else { const a=save('yogaGoal',goal.id); const b=save('yogaInterest',choice.id); status.textContent=a&&b?'Preference saved for your next visit.':'Preference selected; browser storage is unavailable.'; }
 }
 select.addEventListener('change',()=>{if(!select.value){save('yogaGoal','');save('yogaInterest','');}render();});
 document.querySelector('#clear-preference').addEventListener('click',()=>{select.value='';save('yogaGoal','');save('yogaInterest','');render();});
 const saved=readSaved('yogaGoal'); if(goals.some(g=>g.id===saved)){select.value=saved;render(true);}else render();
}
function initForm(){
 const form=document.querySelector('#inquiry-form'); if(!form)return;
 form.noValidate=true;
 const interest=form.elements.interest;
 const requested=new URLSearchParams(location.search).get('interest');
 const saved=readSaved('yogaInterest');
 const selected=classes.some(c=>c.id===requested)?requested:saved;
 if(classes.some(c=>c.id===selected)){interest.value=selected;document.querySelector('#interest-status').textContent='Your class preference has been filled in.';}
 interest.addEventListener('change',()=>{save('yogaInterest',interest.value);document.querySelector('#interest-status').textContent='';});
 const checks=[
 {id:'name',valid:()=>form.elements.name.value.trim().length>0,message:'Enter your full name.'},
 {id:'email',valid:()=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.elements.email.value.trim()),message:'Enter a valid email address.'},
 {id:'interest',valid:()=>classes.some(c=>c.id===interest.value),message:'Select a class or event.'},
 {id:'experience',valid:()=>!!form.elements.experience.value,message:'Select your experience level.'},
 {id:'by-email',valid:()=>!!form.elements.method.value,message:'Choose a contact method.'},
 {id:'phone',valid:()=>form.elements.method.value!=='phone'||/^[+()\d\s.-]{7,20}$/.test(form.elements.phone.value.trim())&&form.elements.phone.value.replace(/\D/g,'').length>=7,message:'Enter a valid phone number if choosing phone contact.'},
 {id:'message',valid:()=>form.elements.message.value.trim().length>=10,message:'Enter a message of at least 10 characters.'}
 ];
 function validate(check){const field=document.getElementById(check.id);const error=document.getElementById(check.id+'-error');const valid=check.valid();error.textContent=valid?'':check.message;field.setAttribute('aria-invalid',String(!valid));if(check.id==='by-email')document.querySelector('#by-phone').setAttribute('aria-invalid',String(!valid));return valid;}
 let attempted=false;
 form.addEventListener('submit',event=>{event.preventDefault();attempted=true;const invalid=checks.filter(check=>!validate(check));const status=document.querySelector('#form-status');if(invalid.length){status.textContent='Please correct the highlighted fields.';document.getElementById(invalid[0].id).focus();return;}save('yogaInterest',interest.value);status.textContent='Your inquiry is valid. This demonstration does not send messages to a server.';});
 form.addEventListener('input',()=>{if(attempted)checks.forEach(validate);document.querySelector('#form-status').textContent='';});
 form.addEventListener('change',()=>{if(attempted)checks.forEach(validate);});
 form.addEventListener('reset',()=>{attempted=false;checks.forEach(c=>{document.getElementById(c.id+'-error').textContent='';document.getElementById(c.id).removeAttribute('aria-invalid');});document.querySelector('#by-phone').removeAttribute('aria-invalid');document.querySelector('#form-status').textContent='';document.querySelector('#interest-status').textContent='';});
}
initSelector();initForm();
