/* Epsilon — demo bootstrap. Loaded only by app.html.
   Opening app.html?demo=1 on a browser that has no admin account creates a
   demo admin (demo / demo1234), loads the records labelled DEMO and signs in,
   so a visitor lands inside a working system instead of a sign-in wall.
   If this browser already has an admin, nothing here runs. */
(function(){
  if(location.search.indexOf("demo")<0) return;
  try{
    var hasAdmin = DB.users.some(function(u){ return u.role==="admin" && u.passwordHash; });
    if(hasAdmin) return;
    var a = DB.users.filter(function(u){ return u.role==="admin"; })[0];
    if(!a){ a={id:"u1",name:"Demo Admin",username:"demo",role:"admin",active:true,phone:"",email:""}; DB.users.unshift(a); }
    a.name="Demo Admin"; a.username="demo"; a.passwordHash=hashPw("demo1234");
    a.active=true; a.mustChange=false;
    DB.settings.lang="ar"; DB.settings.userId=a.id;
    save(); setSession(a.id);
    if(typeof loadDemo==="function") loadDemo();
    render();
  }catch(e){ /* leave the normal sign-in screen in place */ }
})();
