(() => {
  const cfg = window.WARDROBE_CONFIG || {};
  const configured = cfg.supabaseUrl && cfg.supabaseAnonKey &&
    !cfg.supabaseUrl.includes("YOUR_") && !cfg.supabaseAnonKey.includes("YOUR_");
  const $ = id => document.getElementById(id);
  let supabase = null, user = null, signupMode = false, activeFilter = "all", items = [];

  const landingView = $("landing-view"), authView = $("auth-view"), wardrobeView = $("wardrobe-view");
  $("enter-wardrobe").addEventListener("click", () => {
    landingView.classList.add("hidden");
    authView.classList.remove("hidden");
  });
  function message(id, text, error=false){ const el=$(id); el.textContent=text; el.style.color=error?"#a44d3f":"#98765c"; }
  function showAuth(){landingView.classList.add("hidden");authView.classList.remove("hidden");wardrobeView.classList.add("hidden");$("signout").classList.add("hidden");}
  function showWardrobe(){landingView.classList.add("hidden");authView.classList.add("hidden");wardrobeView.classList.remove("hidden");$("signout").classList.remove("hidden");}
  function categoryName(c){return ({top:"Top",bottom:"Bottom",dress:"Dress / One-piece",outerwear:"Outerwear",shoes:"Shoes",accessory:"Accessory"})[c]||c;}
  function renderItems(){
    const visible=items.filter(x=>activeFilter==="all"||x.category===activeFilter);
    $("item-count").textContent=`${items.length} ${items.length===1?"item":"items"}`;
    $("closet-grid").innerHTML="";
    if(!visible.length){$("closet-grid").innerHTML='<div class="empty-state"><span>✧</span><h3>Your closet is waiting</h3><p>Add your first clothing item above.</p></div>';return;}
    visible.forEach(item=>{
      const card=document.createElement("article");card.className="item-card";
      const img=document.createElement("img");img.alt=item.name;img.src=item.photoUrl;
      const info=document.createElement("div");info.className="item-info";
      const name=document.createElement("strong");name.textContent=item.name;
      const cat=document.createElement("small");cat.textContent=categoryName(item.category);
      const del=document.createElement("button");del.className="delete-item";del.textContent="Remove item";
      del.addEventListener("click",()=>removeItem(item));
      info.append(name,cat,del);card.append(img,info);$("closet-grid").append(card);
    });
  }
  async function loadItems(){
    const {data,error}=await supabase.from("clothing_items").select("*").order("created_at",{ascending:false});
    if(error){message("upload-message",error.message,true);return;}
    const rows=data||[];
    items=await Promise.all(rows.map(async row=>{
      const {data:file}=await supabase.storage.from("wardrobe").createSignedUrl(row.storage_path,3600);
      return {...row,photoUrl:file?.signedUrl||""};
    }));
    renderItems();
  }
  async function removeItem(item){
    if(!confirm(`Remove "${item.name}" from your wardrobe?`))return;
    const {error}=await supabase.from("clothing_items").delete().eq("id",item.id);
    if(error){message("upload-message",error.message,true);return;}
    await supabase.storage.from("wardrobe").remove([item.storage_path]);
    await loadItems();
  }
  async function enterApp(session){
    user=session.user;showWardrobe();await loadItems();
  }

  $("switch-auth").addEventListener("click",()=>{
    signupMode=!signupMode;
    $("auth-heading").textContent=signupMode?"Create your account":"Welcome back";
    $("auth-copy").textContent=signupMode?"Your private closet starts here.":"Sign in to open your personal wardrobe.";
    $("auth-submit").textContent=signupMode?"Create account":"Sign in";
    $("switch-copy").textContent=signupMode?"Already have an account?":"New here?";
    $("switch-auth").textContent=signupMode?"Sign in":"Create an account";
    $("password").autocomplete=signupMode?"new-password":"current-password";
    message("auth-message","");
  });
  $("auth-form").addEventListener("submit",async e=>{
    e.preventDefault();
    if(!configured){message("auth-message","Setup needed: connect your Supabase project first. See SETUP.md.",true);return;}
    const email=$("email").value.trim(),password=$("password").value;
    $("auth-submit").disabled=true;
    const result=signupMode?await supabase.auth.signUp({email,password}):await supabase.auth.signInWithPassword({email,password});
    $("auth-submit").disabled=false;
    if(result.error){message("auth-message",result.error.message,true);return;}
    if(signupMode&&!result.data.session){message("auth-message","Check your email to confirm your account, then sign in.");return;}
    if(result.data.session)await enterApp(result.data.session);
  });
  $("signout").addEventListener("click",async()=>{await supabase.auth.signOut();items=[];showAuth();});
  $("filters").addEventListener("click",e=>{
    const b=e.target.closest("[data-filter]");if(!b)return;
    activeFilter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderItems();
  });
  $("upload-form").addEventListener("submit",async e=>{
    e.preventDefault();if(!user)return;
    const file=$("item-photo").files[0],name=$("item-name").value.trim(),category=$("item-category").value;
    if(!file)return;
    if(!file.type.startsWith("image/")){message("upload-message","Please choose an image file.",true);return;}
    if(file.size>8*1024*1024){message("upload-message","Please use an image smaller than 8 MB.",true);return;}
    const ext=(file.name.split(".").pop()||"jpg").replace(/[^a-z0-9]/gi,"").toLowerCase();
    const path=`${user.id}/${crypto.randomUUID()}.${ext}`;
    const btn=e.submitter;btn.disabled=true;message("upload-message","Uploading your item…");
    const up=await supabase.storage.from("wardrobe").upload(path,file,{upsert:false,contentType:file.type});
    if(up.error){btn.disabled=false;message("upload-message",up.error.message,true);return;}
    const ins=await supabase.from("clothing_items").insert({user_id:user.id,name,category,storage_path:path});
    if(ins.error){await supabase.storage.from("wardrobe").remove([path]);btn.disabled=false;message("upload-message",ins.error.message,true);return;}
    $("upload-form").reset();btn.disabled=false;message("upload-message","Added to your wardrobe.");
    await loadItems();
  });
  $("tryon-info").addEventListener("click",()=>message("tryon-message","Next stage: we'll add a secure AI try-on service and your private model photo. The AI provider key will stay on the server, never in this page."));
  if(configured&&window.supabase){
    supabase=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);
    supabase.auth.getSession().then(({data})=>{if(data.session)enterApp(data.session);});
    supabase.auth.onAuthStateChange((_event,session)=>{if(session)enterApp(session);else showAuth();});
  } else {
    landingView.classList.remove("hidden");
    authView.classList.add("hidden");
    wardrobeView.classList.add("hidden");
    message("auth-message","Preview mode: connect Supabase to enable private login and cloud saving.");
  }
})();