fr=new URLSearchParams(location.search).get('lang')==='fr'
document.title=storyTitle()
$('fabric').dataset.low=$('fabric').src
$('fabric').dataset.high=$('fabric').dataset.full
mapSetup();mapKeys();readPreferences();buildSeats();content();bootDesk()
$('fabric').addEventListener('load',()=>{lastDraw='';paint()})
