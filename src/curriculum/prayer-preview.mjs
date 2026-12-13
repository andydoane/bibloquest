// Verbatim representative prompts from owner source andydoane/eatyourbible
// pwa/prayer/index.html, blob 8927c96beb684d53ef6d4ddbd7929b18534000b2.
// Preview only; full bank, rotation and owner review deferred.
const entries={
  "praise": [
    "Praise",
    "I praise you for being ___."
  ],
  "kingdom": [
    "God’s Kingdom",
    "Help ____ (a member of your church) share the gospel."
  ],
  "obedience": [
    "Obedience",
    "Help me obey your command to ____."
  ],
  "needs": [
    "Daily Needs",
    "I ask you for ____ (something you need)."
  ],
  "forgiveness": [
    "Forgiveness",
    "Help me be kind and forgiving to ____."
  ],
  "protection": [
    "Protection",
    "When I begin to worry about ____, help me to trust you to care for me."
  ]
};
export function previewPetition(key){
 const entry=Object.hasOwn(entries,key)?entries[key]:null;
 if(!entry)throw Error('Unknown Lord’s Prayer petition');
 return {key,label:entry[0],prompt:entry[1]};
}
