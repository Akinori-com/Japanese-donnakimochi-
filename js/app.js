/**
 * どんな気持ち？ メインアプリケーションロジック
 */
document.addEventListener('DOMContentLoaded', async () => {
  const state = {
    students: [],
    emotions: [],
    currentStudent: null,
    currentEmotion: null,
    capturedPhotoDataUrl: null,
    currentRecords: [],
    albumFilterEmotionId: 'all',
    selectedRecord: null,
    mediaStream: null,
    screenHistory: [],
    currentScreen: 'screen-students',
    editingStudentId: null
  };

  // DOM要素参照
  const els = {
    btnBack: document.getElementById('btn-back'),
    headerTitle: document.getElementById('header-title'),
    studentBadge: document.getElementById('active-student-badge'),
    badgeAvatar: document.getElementById('badge-avatar'),
    badgeName: document.getElementById('badge-name'),
    btnTeacher: document.getElementById('btn-teacher'),

    studentGrid: document.getElementById('student-grid'),
    studentPromptText: document.getElementById('student-prompt-text'),
    modalRegisterStudent: document.getElementById('modal-register-student'),
    btnCloseRegister: document.getElementById('btn-close-register'),
    regStudentName: document.getElementById('reg-student-name'),
    regStudentAvatars: document.getElementById('reg-student-avatars'),
    btnSubmitRegister: document.getElementById('btn-submit-register'),
    homeStudentName: document.getElementById('home-student-name'),
    homeAlbumCount: document.getElementById('home-album-count'),
    btnGoEmotions: document.getElementById('btn-go-emotions'),
    btnGoAlbum: document.getElementById('btn-go-album'),

    emotionGrid: document.getElementById('emotion-grid'),

    cameraModelCard: document.getElementById('camera-model-card'),
    cameraModelImg: document.getElementById('camera-model-img'),
    cameraModelLabel: document.getElementById('camera-model-label'),
    video: document.getElementById('camera-video'),
    previewImg: document.getElementById('captured-preview'),
    countdownOverlay: document.getElementById('countdown-overlay'),
    cameraError: document.getElementById('camera-error'),
    cameraErrorDetail: document.getElementById('camera-error-detail'),
    btnDummyCapture: document.getElementById('btn-dummy-capture'),
    controlsLive: document.getElementById('camera-controls-live'),
    controlsPreview: document.getElementById('camera-controls-preview'),
    chkTimer: document.getElementById('chk-timer'),
    btnShutter: document.getElementById('btn-shutter'),
    btnRetake: document.getElementById('btn-retake'),
    btnAcceptPhoto: document.getElementById('btn-accept-photo'),

    namingPhoto: document.getElementById('naming-photo'),
    namingEmotionImg: document.getElementById('naming-emotion-img'),
    namingEmotionLabel: document.getElementById('naming-emotion-label'),
    inputPhotoName: document.getElementById('input-photo-name'),
    btnClearName: document.getElementById('btn-clear-name'),
    wordCardsList: document.getElementById('word-cards-list'),
    btnSaveRecord: document.getElementById('btn-save-record'),

    albumFilters: document.getElementById('album-filters'),
    albumEmpty: document.getElementById('album-empty'),
    albumGrid: document.getElementById('album-grid'),
    btnAlbumStart: document.getElementById('btn-album-start'),

    modalCelebrate: document.getElementById('modal-celebrate'),
    celebrateName: document.getElementById('celebrate-name'),
    btnCelebrateAlbum: document.getElementById('btn-celebrate-album'),
    btnCelebrateAgain: document.getElementById('btn-celebrate-again'),

    modalDetail: document.getElementById('modal-record-detail'),
    btnCloseDetail: document.getElementById('btn-close-detail'),
    detailPhoto: document.getElementById('detail-photo'),
    detailEmotionImg: document.getElementById('detail-emotion-img'),
    detailEmotionLabel: document.getElementById('detail-emotion-label'),
    detailName: document.getElementById('detail-name'),
    detailDate: document.getElementById('detail-date'),
    btnDownloadCard: document.getElementById('btn-download-card'),
    btnDeleteRecord: document.getElementById('btn-delete-record'),

    modalTeacher: document.getElementById('modal-teacher'),
    btnCloseTeacher: document.getElementById('btn-close-teacher'),
    teacherStudentList: document.getElementById('teacher-student-list'),
    btnAddStudent: document.getElementById('btn-add-student'),
    editorTitle: document.getElementById('editor-title'),
    editorForm: document.getElementById('editor-form'),
    editStudentName: document.getElementById('edit-student-name'),
    editStudentAvatars: document.getElementById('edit-student-avatars'),
    editStudentEmotions: document.getElementById('edit-student-emotions'),
    btnSaveStudent: document.getElementById('btn-save-student'),
    btnDeleteStudent: document.getElementById('btn-delete-student'),

    btnShowAddEmotion: document.getElementById('btn-show-add-emotion'),
    addEmotionForm: document.getElementById('add-emotion-form'),
    newEmotionLabel: document.getElementById('new-emotion-label'),
    newEmotionWords: document.getElementById('new-emotion-words'),
    newEmotionFile: document.getElementById('new-emotion-file'),
    newEmotionColor: document.getElementById('new-emotion-color'),
    btnCreateEmotion: document.getElementById('btn-create-emotion'),
    btnCancelEmotion: document.getElementById('btn-cancel-emotion'),
    teacherEmotionList: document.getElementById('teacher-emotion-list'),

    captureCanvas: document.getElementById('capture-canvas'),
    exportCanvas: document.getElementById('export-canvas')
  };

  // 初期化
  await AppDB.initDefaultsIfNeeded();
  await reloadMasterData();
  renderStudentSelection();
  bindEvents();

  async function reloadMasterData() {
    state.students = (await AppDB.getStudents()).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    state.emotions = await AppDB.getEmotions();
    if (state.currentStudent) {
      const updated = state.students.find(s => s.id === state.currentStudent.id);
      state.currentStudent = updated || null;
    }
  }

  // 画面遷移
  function navigateTo(screenId, pushHistory = true) {
    if (state.currentScreen === 'screen-camera' && screenId !== 'screen-camera') {
      stopCamera();
    }
    if (pushHistory && state.currentScreen !== screenId) {
      state.screenHistory.push(state.currentScreen);
    }
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
    state.currentScreen = screenId;

    // ヘッダー更新
    els.btnBack.classList.toggle('hidden', screenId === 'screen-students');
    const showBadge = state.currentStudent && screenId !== 'screen-students';
    els.studentBadge.classList.toggle('hidden', !showBadge);
    if (showBadge) {
      els.badgeAvatar.textContent = state.currentStudent.avatar;
      els.badgeName.textContent = state.currentStudent.name;
    }

    const titles = {
      'screen-students': 'どんな きもち？',
      'screen-student-home': 'なにを する？',
      'screen-emotions': 'きもちを えらぼう',
      'screen-camera': 'かおの まねを しよう',
      'screen-naming': 'なまえを つけよう',
      'screen-album': 'じぶんの アルバム'
    };
    els.headerTitle.textContent = titles[screenId] || 'どんな きもち？';
  }

  function goBack() {
    if (state.screenHistory.length === 0) {
      navigateTo('screen-students', false);
      return;
    }
    const prev = state.screenHistory.pop();
    if (prev === 'screen-student-home' && state.currentStudent) {
      openStudentHome(state.currentStudent, false);
    } else if (prev === 'screen-emotions') {
      renderEmotionSelection();
      navigateTo('screen-emotions', false);
    } else {
      navigateTo(prev, false);
    }
  }

  // 1. 児童選択
  function renderStudentSelection() {
    els.studentGrid.innerHTML = '';
    els.studentPromptText.textContent = state.students.length === 0
      ? 'まずは じぶんの なまえを とうろくしてね'
      : 'じぶんの なまえを えらんでね';

    state.students.forEach(student => {
      const card = document.createElement('button');
      card.className = 'student-card';
      const count = (student.enabledEmotionIds || []).length;
      card.innerHTML = `
        <span class="student-avatar">${escapeHtml(student.avatar)}</span>
        <span class="student-name">${escapeHtml(student.name)}</span>
        <span class="student-meta">きもち ${count}こ</span>
      `;
      card.addEventListener('click', () => openStudentHome(student, true));
      els.studentGrid.appendChild(card);
    });

    // 「新しい児童の追加」カード
    const addCard = document.createElement('button');
    addCard.className = 'student-card student-card-add';
    addCard.innerHTML = `
      <span class="student-add-icon">＋</span>
      <span class="student-add-label">あたらしい じどうの ついか</span>
    `;
    addCard.addEventListener('click', openRegisterStudentModal);
    els.studentGrid.appendChild(addCard);
  }

  function openRegisterStudentModal() {
    els.regStudentName.value = '';
    els.regStudentAvatars.innerHTML = '';
    AppData.AVATAR_OPTIONS.forEach((av, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `avatar-opt ${idx === 0 ? 'selected' : ''}`;
      btn.textContent = av;
      btn.addEventListener('click', () => {
        els.regStudentAvatars.querySelectorAll('.avatar-opt').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
      els.regStudentAvatars.appendChild(btn);
    });
    els.modalRegisterStudent.classList.remove('hidden');
    els.regStudentName.focus();
  }

  async function submitRegisterStudent() {
    const name = els.regStudentName.value.trim();
    if (!name) {
      alert('なまえを いれてね');
      els.regStudentName.focus();
      return;
    }
    const selectedBtn = els.regStudentAvatars.querySelector('.avatar-opt.selected');
    const avatar = selectedBtn ? selectedBtn.textContent : AppData.AVATAR_OPTIONS[0];
    const newStudent = {
      id: `student-${Date.now()}`,
      name,
      avatar,
      enabledEmotionIds: state.emotions.map(e => e.id),
      createdAt: Date.now()
    };

    await AppDB.saveStudent(newStudent);
    await reloadMasterData();
    els.modalRegisterStudent.classList.add('hidden');
    renderStudentSelection();
  }

  // 2. 児童ホーム
  async function openStudentHome(student, pushHistory = true) {
    state.currentStudent = student;
    state.currentRecords = await AppDB.getRecordsByStudent(student.id);
    els.homeStudentName.textContent = `${student.avatar} ${student.name}`;
    els.homeAlbumCount.textContent = `${state.currentRecords.length}まい`;
    navigateTo('screen-student-home', pushHistory);
  }

  // 3. 気持ち選択
  function renderEmotionSelection() {
    const enabledIds = state.currentStudent?.enabledEmotionIds || [];
    const availableEmotions = state.emotions.filter(e => enabledIds.includes(e.id));

    els.emotionGrid.innerHTML = '';
    if (availableEmotions.length === 0) {
      els.emotionGrid.innerHTML = '<p style="text-align:center;font-size:1.2rem;">ひょうじする きもちが ありません。「せんせいよう」から えらんでね。</p>';
      return;
    }

    availableEmotions.forEach(emo => {
      const card = document.createElement('button');
      card.className = 'emotion-card';
      card.style.setProperty('--emo-color', emo.color || '#FFB703');
      card.innerHTML = `
        <img src="${emo.image}" alt="${escapeHtml(emo.label)}">
        <span class="emotion-card-label">${escapeHtml(emo.label)}</span>
      `;
      card.addEventListener('click', () => startCameraStep(emo));
      els.emotionGrid.appendChild(card);
    });
  }

  // 4. カメラ撮影
  async function startCameraStep(emotion) {
    state.currentEmotion = emotion;
    state.capturedPhotoDataUrl = null;

    els.cameraModelCard.style.setProperty('--emo-color', emotion.color || '#FFB703');
    els.cameraModelImg.src = emotion.image;
    els.cameraModelLabel.textContent = emotion.label;

    resetCameraUI();
    navigateTo('screen-camera');
    await startCamera();
  }

  function resetCameraUI() {
    els.video.classList.remove('hidden');
    els.previewImg.classList.add('hidden');
    els.cameraError.classList.add('hidden');
    els.countdownOverlay.classList.add('hidden');
    els.controlsLive.classList.remove('hidden');
    els.controlsPreview.classList.add('hidden');
  }

  async function startCamera() {
    stopCamera();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showCameraError('このブラウザでは カメラが つかえないみたい。');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } },
        audio: false
      });
      state.mediaStream = stream;
      els.video.srcObject = stream;
      await els.video.play();
    } catch (err) {
      showCameraError('カメラの きょかが ないか、カメラが みつかりません。');
    }
  }

  function stopCamera() {
    if (state.mediaStream) {
      state.mediaStream.getTracks().forEach(t => t.stop());
      state.mediaStream = null;
    }
    els.video.srcObject = null;
  }

  function showCameraError(msg) {
    els.video.classList.add('hidden');
    els.cameraError.classList.remove('hidden');
    els.cameraErrorDetail.textContent = msg;
  }

  async function handleShutterClick() {
    if (!state.mediaStream) return;
    els.btnShutter.disabled = true;

    if (els.chkTimer.checked) {
      els.countdownOverlay.classList.remove('hidden');
      for (let i = 3; i >= 1; i--) {
        els.countdownOverlay.textContent = i;
        await sleep(850);
      }
      els.countdownOverlay.classList.add('hidden');
    }

    captureVideoFrame();
    els.btnShutter.disabled = false;
  }

  function captureVideoFrame() {
    const video = els.video;
    const w = video.videoWidth || 640;
    const h = video.videoHeight || 480;
    const canvas = els.captureCanvas;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');

    // インカメラは鏡と同じ左右反転で保存する
    ctx.save();
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, w, h);
    ctx.restore();

    state.capturedPhotoDataUrl = canvas.toDataURL('image/jpeg', 0.88);
    showCapturedPreview();
  }

  function captureDummyPractice() {
    // カメラなし環境用の練習用ダミー画像生成
    const canvas = els.captureCanvas;
    canvas.width = 640;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = state.currentEmotion.bgColor || '#FFF8E1';
    ctx.fillRect(0, 0, 640, 480);

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 195, 75, 250, 250);
      ctx.fillStyle = '#2B2D42';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`れんしゅう：${state.currentEmotion.label}`, 320, 395);
      state.capturedPhotoDataUrl = canvas.toDataURL('image/png');
      showCapturedPreview();
    };
    img.src = state.currentEmotion.image;
  }

  function showCapturedPreview() {
    els.previewImg.src = state.capturedPhotoDataUrl;
    els.video.classList.add('hidden');
    els.cameraError.classList.add('hidden');
    els.previewImg.classList.remove('hidden');
    els.controlsLive.classList.add('hidden');
    els.controlsPreview.classList.remove('hidden');
  }

  // 5. 名前付け画面
  function openNamingStep() {
    stopCamera();
    els.namingPhoto.src = state.capturedPhotoDataUrl;
    els.namingEmotionImg.src = state.currentEmotion.image;
    els.namingEmotionLabel.textContent = state.currentEmotion.label;
    els.inputPhotoName.value = '';

    els.wordCardsList.innerHTML = '';
    const words = state.currentEmotion.words || [state.currentEmotion.label];
    words.forEach(word => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'word-chip';
      chip.textContent = word;
      chip.addEventListener('click', () => {
        els.inputPhotoName.value = word;
      });
      els.wordCardsList.appendChild(chip);
    });

    navigateTo('screen-naming');
  }

  async function saveCurrentRecord() {
    const chosenName = els.inputPhotoName.value.trim() || state.currentEmotion.label;
    const record = {
      id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      studentId: state.currentStudent.id,
      emotionId: state.currentEmotion.id,
      emotionLabel: state.currentEmotion.label,
      emotionImage: state.currentEmotion.image,
      photoDataUrl: state.capturedPhotoDataUrl,
      name: chosenName,
      createdAt: Date.now()
    };

    await AppDB.saveRecord(record);
    state.currentRecords = await AppDB.getRecordsByStudent(state.currentStudent.id);

    els.celebrateName.textContent = `「${chosenName}」`;
    els.modalCelebrate.classList.remove('hidden');
  }

  // 6. アルバム画面
  async function openAlbumScreen() {
    state.currentRecords = await AppDB.getRecordsByStudent(state.currentStudent.id);
    state.albumFilterEmotionId = 'all';
    renderAlbumFilters();
    renderAlbumGrid();
    navigateTo('screen-album');
  }

  function renderAlbumFilters() {
    els.albumFilters.innerHTML = '';
    const allBtn = document.createElement('button');
    allBtn.className = `filter-pill ${state.albumFilterEmotionId === 'all' ? 'active' : ''}`;
    allBtn.textContent = `ぜんぶ (${state.currentRecords.length})`;
    allBtn.addEventListener('click', () => {
      state.albumFilterEmotionId = 'all';
      renderAlbumFilters();
      renderAlbumGrid();
    });
    els.albumFilters.appendChild(allBtn);

    const enabledIds = state.currentStudent?.enabledEmotionIds || [];
    state.emotions
      .filter(e => enabledIds.includes(e.id) || state.currentRecords.some(r => r.emotionId === e.id))
      .forEach(emo => {
        const count = state.currentRecords.filter(r => r.emotionId === emo.id).length;
        if (count === 0) return;
        const btn = document.createElement('button');
        btn.className = `filter-pill ${state.albumFilterEmotionId === emo.id ? 'active' : ''}`;
        btn.innerHTML = `<img src="${emo.image}" alt=""> ${escapeHtml(emo.label)} (${count})`;
        btn.addEventListener('click', () => {
          state.albumFilterEmotionId = emo.id;
          renderAlbumFilters();
          renderAlbumGrid();
        });
        els.albumFilters.appendChild(btn);
      });
  }

  function renderAlbumGrid() {
    const filtered = state.albumFilterEmotionId === 'all'
      ? state.currentRecords
      : state.currentRecords.filter(r => r.emotionId === state.albumFilterEmotionId);

    els.albumGrid.innerHTML = '';
    els.albumEmpty.classList.toggle('hidden', state.currentRecords.length > 0);
    els.albumFilters.classList.toggle('hidden', state.currentRecords.length === 0);

    filtered.forEach(rec => {
      const card = document.createElement('div');
      card.className = 'album-card';
      card.innerHTML = `
        <div class="album-card-img-wrap">
          <img src="${rec.photoDataUrl}" alt="${escapeHtml(rec.name)}">
          <div class="album-card-badge">
            <img src="${rec.emotionImage}" alt="${escapeHtml(rec.emotionLabel)}">
          </div>
        </div>
        <div class="album-card-body">
          <div class="album-card-name">${escapeHtml(rec.name)}</div>
          <div class="album-card-date">${formatDate(rec.createdAt)}</div>
        </div>
      `;
      card.addEventListener('click', () => openRecordDetail(rec));
      els.albumGrid.appendChild(card);
    });
  }

  function openRecordDetail(rec) {
    state.selectedRecord = rec;
    els.detailPhoto.src = rec.photoDataUrl;
    els.detailEmotionImg.src = rec.emotionImage;
    els.detailEmotionLabel.textContent = rec.emotionLabel;
    els.detailName.textContent = rec.name;
    els.detailDate.textContent = formatDate(rec.createdAt);
    els.modalDetail.classList.remove('hidden');
  }

  function downloadRecordCard() {
    const rec = state.selectedRecord;
    if (!rec) return;
    const canvas = els.exportCanvas;
    canvas.width = 720;
    canvas.height = 840;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, 720, 840);
    ctx.strokeStyle = '#FFB703';
    ctx.lineWidth = 16;
    ctx.strokeRect(16, 16, 688, 808);

    const photo = new Image();
    photo.onload = () => {
      ctx.drawImage(photo, 60, 60, 600, 450);

      const emoImg = new Image();
      emoImg.onload = () => {
        ctx.drawImage(emoImg, 70, 540, 120, 120);
        ctx.fillStyle = '#2B2D42';
        ctx.font = 'bold 54px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(rec.name, 215, 610);

        ctx.fillStyle = '#5C6274';
        ctx.font = 'bold 28px sans-serif';
        ctx.fillText(`${state.currentStudent.name} ・ ${formatDate(rec.createdAt)}`, 215, 665);

        const link = document.createElement('a');
        link.download = `kimochi-${rec.name}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      };
      emoImg.src = rec.emotionImage;
    };
    photo.src = rec.photoDataUrl;
  }

  // 7. 先生用設定モーダル
  function openTeacherModal() {
    renderTeacherStudentList();
    renderTeacherEmotionList();
    if (state.students.length > 0 && !state.editingStudentId) {
      selectStudentForEdit(state.students[0].id);
    } else if (state.editingStudentId) {
      selectStudentForEdit(state.editingStudentId);
    }
    els.modalTeacher.classList.remove('hidden');
  }

  function renderTeacherStudentList() {
    els.teacherStudentList.innerHTML = '';
    state.students.forEach(st => {
      const btn = document.createElement('button');
      btn.className = `teacher-student-item ${state.editingStudentId === st.id ? 'active' : ''}`;
      btn.innerHTML = `<span>${escapeHtml(st.avatar)}</span><span>${escapeHtml(st.name)}</span>`;
      btn.addEventListener('click', () => selectStudentForEdit(st.id));
      els.teacherStudentList.appendChild(btn);
    });
  }

  function selectStudentForEdit(studentId) {
    state.editingStudentId = studentId;
    renderTeacherStudentList();
    const student = state.students.find(s => s.id === studentId);
    if (!student) {
      els.editorForm.classList.add('hidden');
      els.editorTitle.textContent = '児童を選択してください';
      return;
    }

    els.editorTitle.textContent = `${student.name} の設定`;
    els.editorForm.classList.remove('hidden');
    els.editStudentName.value = student.name;

    // アバターピッカー
    els.editStudentAvatars.innerHTML = '';
    AppData.AVATAR_OPTIONS.forEach(av => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `avatar-opt ${student.avatar === av ? 'selected' : ''}`;
      btn.textContent = av;
      btn.addEventListener('click', () => {
        els.editStudentAvatars.querySelectorAll('.avatar-opt').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
      els.editStudentAvatars.appendChild(btn);
    });

    // 感情チェックボックス（児童ごとの増減）
    els.editStudentEmotions.innerHTML = '';
    const enabledSet = new Set(student.enabledEmotionIds || []);
    state.emotions.forEach(emo => {
      const label = document.createElement('label');
      label.className = 'emo-check-item';
      const checked = enabledSet.has(emo.id) ? 'checked' : '';
      label.innerHTML = `
        <input type="checkbox" value="${emo.id}" ${checked}>
        <img src="${emo.image}" alt="">
        <span>${escapeHtml(emo.label)}</span>
      `;
      els.editStudentEmotions.appendChild(label);
    });
  }

  async function saveStudentEdits() {
    const student = state.students.find(s => s.id === state.editingStudentId);
    if (!student) return;
    const name = els.editStudentName.value.trim();
    if (!name) {
      alert('なまえを入力してください');
      return;
    }
    const selectedAvatarBtn = els.editStudentAvatars.querySelector('.avatar-opt.selected');
    const avatar = selectedAvatarBtn ? selectedAvatarBtn.textContent : student.avatar;
    const enabledEmotionIds = Array.from(
      els.editStudentEmotions.querySelectorAll('input[type="checkbox"]:checked')
    ).map(cb => cb.value);

    const updated = {
      ...student,
      name,
      avatar,
      enabledEmotionIds
    };
    await AppDB.saveStudent(updated);
    await reloadMasterData();
    renderTeacherStudentList();
    renderStudentSelection();
    if (state.currentScreen === 'screen-emotions') {
      renderEmotionSelection();
    }
    alert('保存しました');
  }

  async function addNewStudent() {
    const newStudent = {
      id: `student-${Date.now()}`,
      name: 'あたらしい じどう',
      avatar: AppData.AVATAR_OPTIONS[state.students.length % AppData.AVATAR_OPTIONS.length],
      enabledEmotionIds: state.emotions.slice(0, 6).map(e => e.id),
      createdAt: Date.now()
    };
    await AppDB.saveStudent(newStudent);
    await reloadMasterData();
    selectStudentForEdit(newStudent.id);
    renderStudentSelection();
  }

  async function deleteEditingStudent() {
    if (!state.editingStudentId) return;
    if (!confirm('この児童とアルバムの写真をすべて削除しますか？')) return;
    await AppDB.deleteStudent(state.editingStudentId);
    if (state.currentStudent?.id === state.editingStudentId) {
      state.currentStudent = null;
      navigateTo('screen-students', false);
    }
    state.editingStudentId = null;
    await reloadMasterData();
    renderTeacherStudentList();
    renderStudentSelection();
    els.editorForm.classList.add('hidden');
  }

  function renderTeacherEmotionList() {
    els.teacherEmotionList.innerHTML = '';
    state.emotions.forEach(emo => {
      const card = document.createElement('div');
      card.className = 'teacher-emotion-card';
      card.innerHTML = `
        <img src="${emo.image}" alt="">
        <div class="teacher-emotion-info">
          <div class="title">${escapeHtml(emo.label)}</div>
          <div class="sub">${(emo.words || []).slice(0, 3).join(' / ')}</div>
        </div>
        ${emo.isDefault ? '' : '<button class="btn-sub btn-danger btn-del-emo">削除</button>'}
      `;
      const delBtn = card.querySelector('.btn-del-emo');
      if (delBtn) {
        delBtn.addEventListener('click', async () => {
          if (!confirm(`「${emo.label}」を削除しますか？`)) return;
          await AppDB.deleteEmotion(emo.id);
          await reloadMasterData();
          renderTeacherEmotionList();
          if (state.editingStudentId) selectStudentForEdit(state.editingStudentId);
        });
      }
      els.teacherEmotionList.appendChild(card);
    });
  }

  async function createCustomEmotion() {
    const label = els.newEmotionLabel.value.trim();
    const wordsRaw = els.newEmotionWords.value.trim();
    const file = els.newEmotionFile.files[0];
    const color = els.newEmotionColor.value;

    if (!label || !file) {
      alert('表示名とイラスト画像を指定してください');
      return;
    }

    const imageDataUrl = await readFileAsDataUrl(file);
    const words = wordsRaw
      ? wordsRaw.split(/[、,\s]+/).map(w => w.trim()).filter(Boolean)
      : [label];

    const newEmo = {
      id: `emo-${Date.now()}`,
      label,
      kanjiLabel: label,
      image: imageDataUrl,
      color,
      bgColor: '#FFFDF7',
      words,
      isDefault: false
    };

    await AppDB.saveEmotion(newEmo);
    await reloadMasterData();
    els.addEmotionForm.classList.add('hidden');
    els.newEmotionLabel.value = '';
    els.newEmotionWords.value = '';
    els.newEmotionFile.value = '';
    renderTeacherEmotionList();
    if (state.editingStudentId) selectStudentForEdit(state.editingStudentId);
  }

  // イベント登録
  function bindEvents() {
    els.btnBack.addEventListener('click', goBack);
    els.btnGoEmotions.addEventListener('click', () => {
      renderEmotionSelection();
      navigateTo('screen-emotions');
    });
    els.btnGoAlbum.addEventListener('click', openAlbumScreen);
    els.btnAlbumStart.addEventListener('click', () => {
      renderEmotionSelection();
      navigateTo('screen-emotions');
    });

    els.btnShutter.addEventListener('click', handleShutterClick);
    els.btnDummyCapture.addEventListener('click', captureDummyPractice);
    els.btnRetake.addEventListener('click', () => {
      resetCameraUI();
      if (!state.mediaStream) startCamera();
    });
    els.btnAcceptPhoto.addEventListener('click', openNamingStep);

    els.btnClearName.addEventListener('click', () => {
      els.inputPhotoName.value = '';
      els.inputPhotoName.focus();
    });
    els.btnSaveRecord.addEventListener('click', saveCurrentRecord);

    els.btnCelebrateAlbum.addEventListener('click', () => {
      els.modalCelebrate.classList.add('hidden');
      state.screenHistory = ['screen-students', 'screen-student-home'];
      openAlbumScreen();
    });
    els.btnCelebrateAgain.addEventListener('click', () => {
      els.modalCelebrate.classList.add('hidden');
      state.screenHistory = ['screen-students', 'screen-student-home'];
      renderEmotionSelection();
      navigateTo('screen-emotions', false);
    });

    els.btnCloseDetail.addEventListener('click', () => els.modalDetail.classList.add('hidden'));
    els.btnDownloadCard.addEventListener('click', downloadRecordCard);
    els.btnDeleteRecord.addEventListener('click', async () => {
      if (!state.selectedRecord) return;
      if (!confirm('この しゃしんを けしますか？')) return;
      await AppDB.deleteRecord(state.selectedRecord.id);
      els.modalDetail.classList.add('hidden');
      state.currentRecords = await AppDB.getRecordsByStudent(state.currentStudent.id);
      renderAlbumFilters();
      renderAlbumGrid();
    });

    els.btnTeacher.addEventListener('click', openTeacherModal);
    els.btnCloseTeacher.addEventListener('click', () => els.modalTeacher.classList.add('hidden'));

    document.querySelectorAll('.teacher-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.teacher-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.teacher-tab-panel').forEach(p => p.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
      });
    });

    els.btnAddStudent.addEventListener('click', addNewStudent);
    els.btnSaveStudent.addEventListener('click', saveStudentEdits);
    els.btnDeleteStudent.addEventListener('click', deleteEditingStudent);

    els.btnShowAddEmotion.addEventListener('click', () => els.addEmotionForm.classList.remove('hidden'));
    els.btnCancelEmotion.addEventListener('click', () => els.addEmotionForm.classList.add('hidden'));
    els.btnCreateEmotion.addEventListener('click', createCustomEmotion);

    els.btnCloseRegister.addEventListener('click', () => els.modalRegisterStudent.classList.add('hidden'));
    els.btnSubmitRegister.addEventListener('click', submitRegisterStudent);
  }

  // ユーティリティ
  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatDate(ts) {
    const d = new Date(ts);
    return `${d.getFullYear()}ねん${d.getMonth() + 1}がつ${d.getDate()}にち`;
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });
  }
});
