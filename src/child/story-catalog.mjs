// Owner's six original devotional volumes. Stable story IDs are independent
// of path membership and approved lesson availability. Reorder or split a path
// without changing the ID used by saved progress, gems, or treasure awards.
const groups=[
 {id:'path-01',color:'green',description:"From Creation through Abraham’s Family",prefix:'ot',first:1,titles:[
  'God Creates the Universe','God Creates People','The Fall of Man','Cain and Abel','The Great Flood','Noah Leaves the Ark','The Tower of Babel','The Call of Abram','Abram and Lot Separate','Three Visitors and Isaac’s Birth','Sodom and Gomorrah','Job','Isaac and Rebekah','Jacob, Esau, and the Birthright','Jacob Steals Esau’s Blessing','Jacob’s Dream','Jacob, Leah, and Rachel','Jacob’s Family','Jacob Wrestles with God'
 ]},
 {id:'path-02',color:'yellow',description:'From Joseph through the Wilderness',prefix:'ot',first:20,titles:[
  'Joseph and his Brothers','Joseph Works for Potiphar','Joseph in Prison',"Pharaoh's Dream",'Joseph Tests His Brothers','Joseph Forgives His Brothers','Birth of Moses','Moses and the Burning Bush','Moses and Aaron Speak to Pharaoh','The Plagues of Egypt','The Tenth Plague and the Passover','God Parts the Red Sea','God Provides in the Wilderness','God Gives the Law','The Ten Commandments','The Golden Calf','The Tabernacle','Spies in the Promised Land','The Israelites Wander in the Wilderness'
 ]},
 {id:'path-03',color:'orange',description:'From the Promised Land through King David',prefix:'ot',first:39,titles:[
  'Rahab and the Spies','Crossing the Jordan River','The Battle of Jericho','Achan’s Sin','The Sun Stands Still','The First Three Judges','Gideon','Samson','Ruth','Samuel is Born','God Speaks to Samuel','Philistines Capture the Ark','Saul Becomes King','Saul Disobeys God','David is Anointed King','David Plays Music for Saul','David and Goliath','Saul is Jealous of David','Jonathan Helps David Escape','David Spares Saul’s Life','God’s Promise to David','David and Bathsheba'
 ]},
 {id:'path-04',color:'red',description:'From King Solomon through Nehemiah',prefix:'ot',first:61,titles:[
  'God Gives Solomon Wisdom','Solomon Builds the Temple','The Kingdom is Torn Apart','Elijah and the Widow','Elijah vs. the Prophets of Baal','Elijah is Taken to Heaven',"Elisha's Many Miracles",'God Heals Naaman','God Saves Elisha From an Army','Jonah and the Big Fish','Josiah Finds the Scroll of the Law','The Fall of Israel and Judah',"Daniel and the King's Dream",'Shadrach, Meshach, and Abednego','King Nebuchadnezzar’s Second Dream','Daniel and the Lions’ Den','The Temple is Rebuilt','Esther','Nehemiah Rebuilds the Wall'
 ]},
 {id:'path-05',color:'blue',description:'The Birth and Ministry of Jesus',prefix:'nt',first:1,titles:[
  'Zechariah and Elizabeth','An Angel Visits Mary and Joseph','The Birth of Jesus','The Wise Men Visit Jesus','Young Jesus at the Temple','John the Baptist','The Baptism and Temptation of Jesus','The Twelve Disciples','Jesus and Nicodemus','Jesus Turns Water Into Wine and Calms the Storm','Jesus Heals a Man Who Could Not Walk','Jesus Drives Out Evil Spirits','Jesus Heals Jairus’ Daughter','Jesus Feeds the 5000','Jesus Walks on Water','The Pharisees','Jesus Heals a Man Born Blind','Mary, Martha, and Worry','Jesus Raises Lazarus','The Rich Young Man and Zacchaeus','The Great Commandments','The Good Samaritan and the Unforgiving Servant'
 ]},
 {id:'path-06',color:'purple',description:'From Jesus’ Parables through the Early Church',prefix:'nt',first:23,titles:[
  'The Lost Coin, Sheep, and Son','Jesus Teaches About Prayer','Parables about God’s Kingdom','Jesus and the Children','The Triumphal Entry & Cleansing of the Temple','The Last Supper','Judas’ Betrayal and the Garden of Gethsemane','Peter Denies Jesus','Jesus is Crucified','Jesus Rises From the Dead','Thomas Doubts','Jesus on the Road to Emmaus','The Great Commission and the Ascension','The Holy Spirit Comes','Peter Heals a Man Who Could Not Walk','Stephen and Philip','Saul Meets Jesus','Peter Escapes from Prison','Saul and Barnabas’ Missionary Journey','Paul and Silas in Prison','Paul’s Journey to Rome','Jesus is Coming Again'
 ]}
];
// Artwork is resolved from the validated runtime lesson, not the static catalog.
export const STORIES=Object.freeze(groups.flatMap(g=>g.titles.map((title,i)=>{
 const number=String(g.first+i).padStart(2,'0'),id=g.prefix+number;
 return Object.freeze({id,code:g.prefix.toUpperCase()+' '+number,title,artwork:null});
})));
export const STORY_PATHS=Object.freeze(groups.map((g,i)=>Object.freeze({
 id:g.id,title:'Story Path '+(i+1),description:g.description,color:g.color,cover:null,
 storyIds:Object.freeze(g.titles.map((_,j)=>g.prefix+String(g.first+j).padStart(2,'0')))
})));
export const storyById=(id)=>STORIES.find(s=>s.id===id)??null;
export const pathById=(id)=>STORY_PATHS.find(p=>p.id===id)??null;
export const pathForStory=(id)=>STORY_PATHS.find(p=>p.storyIds.includes(id))??null;
export function stepPath(id,direction,paths=STORY_PATHS){
 if(!paths.length)return null;
 const index=paths.findIndex(p=>p.id===id);
 if(index===-1)return paths[0].id;
 return paths[(index+(direction<0?-1:1)+paths.length)%paths.length].id;
}
export function swipeDirection(dx,dy){
 return Math.abs(dx)>=48&&Math.abs(dx)>Math.abs(dy)*1.5?(dx<0?1:-1):0;
}
export function storyStatus(story,lesson,progress){
 // Only the exact validated loaded runtime lesson is playable. A catalog row
 // alone never grants reading, scoring, a treasure, or starts progress.
 if(!story||lesson?.id!==story.id||lesson.days?.length!==6)return 'coming-soon';
 if(progress?.storyId!==story.id)return 'available';
 if(progress.completedDates.length===6&&['earned','complete'].includes(progress.treasureState))return 'completed';
 return 'available';
}
export function runtimeStory(id,lesson){const story=storyById(id);return story&&lesson?.id===id?{...story,title:lesson.title??story.title,artwork:'stories/'+id+'.png'}:story}
export function storySummary(story,lesson){
 if(storyStatus(story,lesson,null)!=='available')return null;
 return lesson.storySummary??lesson.days[0].intro?.text??null;
}
