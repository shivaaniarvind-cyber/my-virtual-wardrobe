(() => {
  const $ = id => document.getElementById(id);
  const landing = $('landing-view');
  const wardrobe = $('wardrobe-view');
  let topUrl = '', bottomUrl = '', shoeUrl = '';
  const labels = {'front-tuck':'FRONT TUCK','loose':'RELAXED LOOSE','half-tuck':'HALF TUCK'};

  $('enter-wardrobe').addEventListener('click', () => {
    landing.classList.add('hidden');
    wardrobe.classList.remove('hidden');
    window.scrollTo({top:0, behavior:'smooth'});
  });

  function showImage(target, url, alt) {
    target.innerHTML = '';
    if (!url) {
      const p = document.createElement('div'); p.className = 'placeholder'; p.textContent = alt;
      target.appendChild(p); return;
    }
    const img = document.createElement('img'); img.src = url; img.alt = alt;
    target.appendChild(img);
  }
  function readImage(file, callback) {
    if (!file) return;
    if (!file.type.startsWith('image/')) { $('upload-message').textContent = 'Please choose an image file.'; return; }
    const reader = new FileReader();
    reader.onload = () => callback(reader.result);
    reader.readAsDataURL(file);
  }

  $('upload-form').addEventListener('submit', e => {
    e.preventDefault();
    const topFile = $('top-photo').files[0], bottomFile = $('bottom-photo').files[0];
    if (!topFile || !bottomFile) return;
    $('upload-message').textContent = 'Loading your outfit preview…';
    let pending = 2;
    const done = () => {
      pending--;
      if (pending === 0) {
        showImage($('top-preview'), topUrl, 'Your top');
        showImage($('bottom-preview'), bottomUrl, 'Your bottom');
        $('upload-message').textContent = 'Your outfit photos are ready. Choose a styling idea below.';
        $('styling-section')?.scrollIntoView({behavior:'smooth',block:'start'});
      }
    };
    readImage(topFile, url => { topUrl = url; done(); });
    readImage(bottomFile, url => { bottomUrl = url; done(); });
  });

  $('look-options').addEventListener('click', e => {
    const button = e.target.closest('[data-look]');
    if (!button) return;
    document.querySelectorAll('.look-option').forEach(b => b.classList.toggle('active', b === button));
    const look = button.dataset.look;
    $('outfit-stage').className = `outfit-stage ${look}`;
    $('preview-label').textContent = labels[look];
  });

  $('shoe-photo').addEventListener('change', e => {
    const file = e.target.files[0];
    readImage(file, url => { shoeUrl = url; showImage($('shoe-preview'), shoeUrl, 'Your footwear'); });
  });
  $('clear-shoes').addEventListener('click', () => {
    shoeUrl = ''; $('shoe-photo').value = ''; showImage($('shoe-preview'), '', 'Footwear preview');
  });
})();
