export const COLORS=Object.freeze({red:'#ff5a51',orange:'#ffa351',yellow:'#ffc751',green:'#a7cb6f',blue:'#40b9c5',purple:'#7f66c6',charcoal:'#333333',offWhite:'#f2f2f2'});
export const ACTIVITIES=Object.freeze([['Get Ready','get-ready'],['Bible','bible'],['Think','think'],['Challenge','challenge'],['Prayer','prayer'],['Trail','trail']]);
export const SCREENS=Object.freeze(['welcome','story','checklist','ready','bible','think','bite','challenge','prayer','trail','vault','treasure']);
export const TRAILS=Object.freeze({
 phone:{file:'countryside-phone.png',ratio:941/1672,points:[[.316,.733],[.783,.595],[.186,.480],[.720,.370],[.229,.285],[.64,.17]]},
 tablet:{file:'countryside-tablet.png',ratio:1086/1448,points:[[.363,.784],[.744,.683],[.220,.555],[.694,.443],[.261,.343],[.62,.195]]}
});
export const tabletLayout=(w,h)=>w/h>=.66;
export const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export const readingSize=(base,level)=>base*[.82,1,1.18,1.36][clamp(level,0,3)];
