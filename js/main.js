/* ==========================================================================
   Ömer Eren Küçüktop — Portfolyo JavaScript Dosyası
   Konsol hatasız, sade ve okunabilir etkileşimler:
   1. Tema geçişi (koyu/açık) + localStorage kaydı
   2. Mobil menü + aktif bölüm takibi + kaydırma çubuğu
   3. Proje kategori filtreleme
   4. Proje detay modal penceresi (Escape ve dış tık destekli)
   5. Mini Laboratuvar (Toprak Nem Simülatörü + Web Audio Nota Pad)
   6. E-posta kopyalama + doğrulamalı iletişim formu taslağı
   ========================================================================== */

'use strict';

/* Gerçek projelere ait detay verileri */
const PROJECT_DATA = {
  sulama: {
    title: 'Akıllı Sulama Sistemi',
    category: 'Donanım & Arduino',
    badgeClass: 'cat-donanim',
    image: 'assets/project-sulama.svg',
    alt: 'Akıllı sulama sistemi şeması',
    description:
      'Toprağın nem seviyesini sensör üzerinden okuyarak ihtiyaç olduğunda sulamayı otomatik devreye sokan Arduino tabanlı kontrol sistemi.',
    highlights: [
      'Analog sensör değerinin okunup yüzde aralığına dönüştürülmesi.',
      'Belirlenen nem eşiğine göre koşul yapısıyla pompa kontrolü.',
      'Gereksiz su tüketimini önlemeye yönelik otomatik kapanma mantığı.'
    ],
    tech: ['Arduino IDE', 'Nem Sensörü', 'Koşul Mantığı']
  },
  muzik: {
    title: 'Arduino ile Müzik Aleti',
    category: 'Donanım & Arduino',
    badgeClass: 'cat-donanim',
    image: 'assets/project-muzik.svg',
    alt: 'Arduino ile müzik aleti şeması',
    description:
      'Kullanıcı girdilerini farklı nota frekanslarına eşleyerek ses çıkışı üreten, donanım ve yazılımı birleştiren etkileşimli bir müzik aleti çalışması.',
    highlights: [
      'Her tuş/girdi için ayrı frekans değerlerinin tanımlanması.',
      'Ses üretimi için süre ve ton kontrolünün programlanması.',
      'Hızlı tepki veren basit devre ve kod yapısı.'
    ],
    tech: ['Arduino IDE', 'Buzzer / Ses', 'Frekans Haritalama']
  },
  kiosk: {
    title: 'Sinema Kiosk Sistemi',
    category: 'Yazılım & Otomasyon',
    badgeClass: 'cat-yazilim',
    image: 'assets/project-kiosk.svg',
    alt: 'Sinema kiosk sistemi şeması',
    description:
      'Sinema ziyaretçilerinin film, seans ve koltuk seçimi adımlarını tek bir ekranda hızlı ve anlaşılır şekilde yapabilmesini hedefleyen otomasyon uygulaması.',
    highlights: [
      'Adım adım ilerleyen sade kiosk ekran akışı.',
      'Koltuk seçimi ve bilet özeti mantığının düzenli tutulması.',
      'Kullanıcının hata yapmasını azaltan anlaşılır arayüz yerleşimi.'
    ],
    tech: ['C#', 'Ekran Tasarımı', 'Otomasyon']
  },
  hastane: {
    title: 'Hastane Otomasyon Sistemleri',
    category: 'Yazılım & Otomasyon',
    badgeClass: 'cat-yazilim',
    image: 'assets/project-hastane.svg',
    alt: 'Hastane otomasyon sistemi şeması',
    description:
      'Kayıt, bilgi düzenleme ve temel takip süreçlerini daha düzenli yönetmeye odaklanan çeşitli hastane otomasyon projeleri.',
    highlights: [
      'Kayıt ve sorgulama işlemlerini anlaşılır ekranlarda toplama.',
      'Farklı senaryolar için tekrar kullanılabilir form yapıları.',
      'Temel doğrulama ve düzenli veri giriş akışları.'
    ],
    tech: ['C#', 'Kayıt Yönetimi', 'Otomasyon']
  }
};

const CONTACT_EMAIL = '297eren@gmail.com';
let toastTimer = null;
let lastFocusedElement = null;
let audioCtx = null;

/* Kısa bildirim balonu gösterme */
function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('is-visible');

  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2600);
}

/* 1. Tema Yönetimi */
function initTheme() {
  const root = document.documentElement;
  const toggleBtn = document.getElementById('themeToggle');
  if (!toggleBtn) return;

  try {
    const saved = window.localStorage.getItem('omer-theme');
    if (saved === 'light' || saved === 'dark') {
      root.setAttribute('data-theme', saved);
    }
  } catch {
    // localStorage kapalıysa varsayılan koyu tema kullanılır.
  }

  toggleBtn.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);

    try {
      window.localStorage.setItem('omer-theme', next);
    } catch {
      // Depolama hatası uygulama akışını kesmez.
    }
  });
}

/* 2. Mobil Menü, Aktif Bölüm Takibi ve Scroll Progress */
function initNavigation() {
  const menuToggle = document.getElementById('menuToggle');
  const siteNav = document.getElementById('siteNav');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const progressBar = document.getElementById('scrollProgress');

  if (menuToggle && siteNav) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.classList.toggle('is-open', !expanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        siteNav.classList.remove('is-open');
      });
    });
  }

  /* Kaydırma ilerleme çubuğu */
  if (progressBar) {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min((scrollTop / maxScroll) * 100, 100) : 0;
      progressBar.style.width = `${ratio}%`;
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
  }

  /* Ekranda görünen bölümü menüde işaretle */
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );

    sections.forEach((section) => observer.observe(section));
  }
}

/* 3. Proje Kategori Filtreleme */
function initProjectFilters() {
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const cards = Array.from(document.querySelectorAll('.project-card'));
  const filterStatus = document.getElementById('filterStatus');

  if (filterButtons.length === 0 || cards.length === 0) return;

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';

      filterButtons.forEach((other) => {
        const active = other === btn;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });

      let visibleCount = 0;
      cards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.hidden = !match;
        if (match) visibleCount += 1;
      });

      if (filterStatus) {
        filterStatus.textContent = `${visibleCount} proje listeleniyor.`;
      }
    });
  });
}

/* 4. Proje Detay Modal Penceresi */
function initProjectModal() {
  const modal = document.getElementById('projectModal');
  const closeBtn = document.getElementById('modalCloseBtn');
  const modalImage = document.getElementById('modalImage');
  const modalCategory = document.getElementById('modalCategory');
  const modalTitle = document.getElementById('modalTitle');
  const modalDescription = document.getElementById('modalDescription');
  const modalHighlights = document.getElementById('modalHighlights');
  const modalTech = document.getElementById('modalTech');

  if (!modal || !closeBtn) return;

  const openModal = (projectId) => {
    const project = PROJECT_DATA[projectId];
    if (!project) return;

    lastFocusedElement = document.activeElement;

    modalImage.src = project.image;
    modalImage.alt = project.alt;
    modalCategory.textContent = project.category;
    modalCategory.className = `cat-badge ${project.badgeClass}`;
    modalTitle.textContent = project.title;
    modalDescription.textContent = project.description;

    modalHighlights.innerHTML = '';
    project.highlights.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      modalHighlights.appendChild(li);
    });

    modalTech.innerHTML = '';
    project.tech.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      modalTech.appendChild(li);
    });

    modal.hidden = false;
    document.body.classList.add('modal-open');
    closeBtn.focus();
  };

  const closeModal = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  };

  document.querySelectorAll('.open-modal-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal(btn.dataset.projectId);
    });
  });

  closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });
}

/* 5. Mini Laboratuvar (Sekmeler + Sulama Simülatörü + Web Audio Nota Pad) */
function initMiniLab() {
  const tabs = Array.from(document.querySelectorAll('.lab-tab'));
  const panels = Array.from(document.querySelectorAll('.lab-panel'));

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.forEach((other) => {
        const active = other === tab;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-selected', String(active));
      });

      panels.forEach((panel) => {
        const isMatch =
          (target === 'sulama' && panel.id === 'panelSulama') ||
          (target === 'muzik' && panel.id === 'panelMuzik');
        panel.hidden = !isMatch;
        panel.classList.toggle('is-active', isMatch);
      });
    });
  });

  /* Akıllı Sulama Toprak Nem Simülatörü */
  const moistureRange = document.getElementById('moistureRange');
  const moistureValue = document.getElementById('moistureValue');
  const moistureFill = document.getElementById('moistureFill');
  const pumpStatus = document.getElementById('pumpStatus');
  const pumpTitle = document.getElementById('pumpTitle');
  const pumpText = document.getElementById('pumpText');
  const lineDry = document.getElementById('lineDry');
  const lineMid = document.getElementById('lineMid');
  const lineWet = document.getElementById('lineWet');

  if (moistureRange && moistureValue && moistureFill && pumpStatus) {
    const updateMoisture = () => {
      const val = Number(moistureRange.value);
      moistureValue.textContent = `%${val}`;
      moistureFill.style.width = `${val}%`;

      pumpStatus.classList.remove('is-idle', 'is-off');
      lineDry.classList.remove('is-highlighted');
      lineMid.classList.remove('is-highlighted');
      lineWet.classList.remove('is-highlighted');

      if (val < 40) {
        pumpTitle.textContent = 'Pompa AÇIK';
        pumpText.textContent = 'Toprak kuru (eşik %40 altında). Sulama başlatıldı.';
        lineDry.classList.add('is-highlighted');
      } else if (val < 70) {
        pumpStatus.classList.add('is-idle');
        pumpTitle.textContent = 'İzlemede (Beklemede)';
        pumpText.textContent = 'Toprak nemi dengeli aralıkta. Sensör okunmaya devam ediyor.';
        lineMid.classList.add('is-highlighted');
      } else {
        pumpStatus.classList.add('is-off');
        pumpTitle.textContent = 'Pompa KAPALI';
        pumpText.textContent = 'Toprak yeterince nemli (%70 ve üzeri). Sulama durduruldu.';
        lineWet.classList.add('is-highlighted');
      }
    };

    updateMoisture();
    moistureRange.addEventListener('input', updateMoisture);
  }

  /* Arduino Nota Pad (Web Audio API ile hafif ton üretimi) */
  const noteButtons = Array.from(document.querySelectorAll('.note-btn'));
  const noteReadout = document.getElementById('noteReadout');
  const noteCodeLine = document.getElementById('noteCodeLine');

  const playTone = (frequency) => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return false;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }

    const now = audioCtx.currentTime;
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(frequency, now);

    gainNode.gain.setValueAtTime(0.001, now);
    gainNode.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start(now);
    oscillator.stop(now + 0.34);
    return true;
  };

  noteButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const note = btn.dataset.note || 'DO';
      const freq = Number(btn.dataset.freq || 261.63);
      const rounded = Math.round(freq);

      playTone(freq);
      btn.classList.add('is-playing');
      window.setTimeout(() => btn.classList.remove('is-playing'), 220);

      if (noteReadout) {
        noteReadout.textContent = `${note} notası çalındı (${rounded} Hz).`;
      }
      if (noteCodeLine) {
        noteCodeLine.textContent = `tone(BUZZER_PIN, ${rounded}, 250); // ${note} notası`;
      }
    });
  });
}

/* 6. E-posta Kopyalama ve Doğrulamalı İletişim Formu */
function initContact() {
  const copyBtn = document.getElementById('copyEmailBtn');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(CONTACT_EMAIL);
        } else {
          const temp = document.createElement('textarea');
          temp.value = CONTACT_EMAIL;
          temp.setAttribute('readonly', '');
          temp.style.position = 'fixed';
          temp.style.left = '-9999px';
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          document.body.removeChild(temp);
        }
        showToast('E-posta adresi panoya kopyalandı.');
      } catch {
        showToast(`Kopyalama yapılamadı: ${CONTACT_EMAIL}`);
      }
    });
  }

  const form = document.getElementById('contactForm');
  const nameInput = document.getElementById('senderName');
  const emailInput = document.getElementById('senderEmail');
  const messageInput = document.getElementById('senderMessage');
  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('emailError');
  const messageError = document.getElementById('messageError');
  const feedback = document.getElementById('formFeedback');

  if (!form || !nameInput || !emailInput || !messageInput || !feedback) return;

  const setFieldError = (input, errorEl, message) => {
    const group = input.closest('.form-group');
    if (group) group.classList.toggle('has-error', Boolean(message));
    if (errorEl) errorEl.textContent = message;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const message = messageInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    let valid = true;

    if (name.length < 2) {
      setFieldError(nameInput, nameError, 'Lütfen en az 2 karakterlik ad soyad gir.');
      valid = false;
    } else {
      setFieldError(nameInput, nameError, '');
    }

    if (!emailPattern.test(email)) {
      setFieldError(emailInput, emailError, 'Lütfen geçerli bir e-posta adresi gir.');
      valid = false;
    } else {
      setFieldError(emailInput, emailError, '');
    }

    if (message.length < 10) {
      setFieldError(messageInput, messageError, 'Lütfen en az 10 karakterlik bir mesaj yaz.');
      valid = false;
    } else {
      setFieldError(messageInput, messageError, '');
    }

    if (!valid) {
      feedback.hidden = true;
      return;
    }

    const subject = encodeURIComponent(`Portfolyo İletişim - ${name}`);
    const body = encodeURIComponent(`Gönderen: ${name}\nE-posta: ${email}\n\n${message}`);
    const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

    feedback.innerHTML = '';
    const text = document.createTextNode('Bilgilerin doğrulandı. Mesajını göndermek için ');
    const link = document.createElement('a');
    link.href = mailtoHref;
    link.textContent = 'e-posta taslağını aç';
    const end = document.createTextNode(' bağlantısına tıklayabilirsin.');

    feedback.appendChild(text);
    feedback.appendChild(link);
    feedback.appendChild(end);
    feedback.hidden = false;

    showToast('Mesaj taslağı hazırlandı.');
  });
}

/* Güncel yıl */
function setCurrentYear() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavigation();
  initProjectFilters();
  initProjectModal();
  initMiniLab();
  initContact();
  setCurrentYear();
});
