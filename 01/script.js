/* =========================================================
   1) สลับหน้า (ประวัติส่วนตัว <-> ติดต่อ) ด้วย hash ใน URL
   ========================================================= */
const views = {
  profile: document.getElementById("view-profile"),
  contact: document.getElementById("view-contact"),
};
const menuLinks = document.querySelectorAll(".menu-link");

function showView(name) {
  if (!views[name]) name = "profile";

  Object.keys(views).forEach(function (key) {
    views[key].hidden = key !== name;
  });

  menuLinks.forEach(function (link) {
    const active = link.dataset.nav === name;
    link.classList.toggle("active", active);
    if (active) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  window.scrollTo(0, 0);

  if (name === "profile") animateSkills();
}

function currentViewFromHash() {
  return window.location.hash.replace("#", "") || "profile";
}

window.addEventListener("hashchange", function () {
  showView(currentViewFromHash());
});

/* =========================================================
   2) แถบทักษะ: เลื่อนความกว้างตามเปอร์เซ็นต์
   ========================================================= */
function animateSkills() {
  const bars = document.querySelectorAll(".bar span");
  bars.forEach(function (bar) { bar.style.width = "0"; });

  // รอให้เบราว์เซอร์วาดค่าเริ่มต้นก่อน แล้วจึงเริ่มเลื่อน
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      bars.forEach(function (bar) {
        bar.style.width = bar.dataset.level + "%";
      });
    });
  });
}

/* =========================================================
   3) คำนวณอายุอัตโนมัติ และปีใน footer
   ========================================================= */
(function setupDates() {
  const birth = new Date(2005, 7, 25); // 25 กรกฎาคม 2548 (ค.ศ. 2005)
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const hadBirthday =
    today.getMonth() > birth.getMonth() ||
    (today.getMonth() === birth.getMonth() && today.getDate() >= birth.getDate());
  if (!hadBirthday) age -= 1;

  document.getElementById("age").textContent = age + " ปี";
  document.getElementById("year").textContent = today.getFullYear() + 543; // พ.ศ.
})();

/* =========================================================
   4) ตรวจสอบฟอร์มติดต่อ
   ========================================================= */
const form = document.getElementById("contact-form");

const rules = {
  name: function (value) {
    if (value === "") return "กรุณากรอกชื่อ-นามสกุล";
    if (value.length < 2) return "ชื่อต้องมีอย่างน้อย 2 ตัวอักษร";
    return "";
  },
  email: function (value) {
    if (value === "") return "กรุณากรอกอีเมล";
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!pattern.test(value)) return "รูปแบบอีเมลไม่ถูกต้อง เช่น name@example.com";
    return "";
  },
  phone: function (value) {
    if (value === "") return "กรุณากรอกเบอร์โทรศัพท์";
    const digits = value.replace(/[\s-]/g, "");
    if (!/^0\d{8,9}$/.test(digits)) return "กรอกเบอร์ 9-10 หลัก ขึ้นต้นด้วย 0";
    return "";
  },
  subject: function (value) {
    if (value === "") return "กรุณากรอกหัวข้อ";
    return "";
  },
  message: function (value) {
    if (value === "") return "กรุณากรอกข้อความ";
    if (value.length < 10) return "ข้อความควรมีอย่างน้อย 10 ตัวอักษร";
    return "";
  },
};

function validateField(name) {
  const input = form.elements[name];
  const errorBox = document.getElementById(name + "-error");
  const message = rules[name](input.value.trim());

  errorBox.textContent = message;
  input.closest(".field").classList.toggle("invalid", message !== "");
  input.setAttribute("aria-invalid", message !== "" ? "true" : "false");

  return message === "";
}

// ตรวจทีละช่องเมื่อผู้ใช้กรอกเสร็จ และแก้ข้อความแจ้งเตือนทันทีเมื่อพิมพ์ใหม่
Object.keys(rules).forEach(function (name) {
  const input = form.elements[name];
  input.addEventListener("blur", function () { validateField(name); });
  input.addEventListener("input", function () {
    if (input.closest(".field").classList.contains("invalid")) validateField(name);
  });
});

form.addEventListener("submit", function (event) {
  event.preventDefault();

  let allValid = true;
  let firstInvalid = null;

  Object.keys(rules).forEach(function (name) {
    const ok = validateField(name);
    if (!ok) {
      allValid = false;
      if (!firstInvalid) firstInvalid = form.elements[name];
    }
  });

  if (!allValid) {
    firstInvalid.focus(); // พาไปยังช่องแรกที่ยังไม่ถูกต้อง
    return;
  }

  alert("ส่งข้อความเสร็จสิ้น");
  form.reset();
});

/* =========================================================
   เริ่มต้น: แสดงหน้าตาม URL
   ========================================================= */
showView(currentViewFromHash());
