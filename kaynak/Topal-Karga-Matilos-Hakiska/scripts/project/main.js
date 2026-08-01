const OYUN_LAYOUT = "Oyun";
const OYUN_SURESI = 60;
const ZIPLAMA_BEKLEME = 0.65;
const ZIPLAMA_EFEKT_SURESI = 0.18;
const PUAN_EFEKT_SURESI = 0.22;
const PUAN_YAZISI_SURESI = 0.85;
const OYUNCU_ZIPLAMA_SURESI = 0.6;
const OYUNCU_ZIPLAMA_YUKSEKLIGI = 120;
const OYUNCU_SEKME_SURESI = 0.6;
const OYUNCU_SEKME_BEKLEMESI = 0.07;
const OYUNCU_SEKME_MESAFESI = 104;
const OYUNCU_SEKME_YUKSEKLIGI = 54;
const OYUNCU_BOYUT_CARPANI = 1.3;
const DENGE_AZALMA_HIZI = 18;
const DENGE_TOPARLANMA_HIZI = 62;
const DENGE_AKTIF_OPAKLIK = 1;
const DENGE_PASIF_OPAKLIK = 0.75;
const DENGE_KAYBETME_GECIKMESI = 1;
const OYUNCU_SEVINME_SURESI = 1;
const NPC_MIN_HIZ = 120;
const NPC_MAX_HIZ = 180;
const NPC_YAKALAMA_MESAFESI = 110;
const NPC_YAKALAMA_GORSEL_ORANI = 0.24;
const NPC_YAKALANMA_SURESI = 1;
const NPC_SENDELEME_BOYUT_DUZELTME = 1.18;
const DENGE_ILK_UYARI_ESIGI = 75;
const DENGE_SARI_ESIGI = 50;
const DENGE_KIRMIZI_ESIGI = 25;
const DENGE_SES_ARALIKLARI = [0, 1.35, 0.72, 0.3];
const DENGE_SES_FONKSIYONLARI = [null, "DengeBipNormal", "DengeBipSari", "DengeBipKirmizi"];
const NPC_AYRILMA_MESAFESI = 135;
const NPC_AYRILMA_ETKI_MESAFESI = 180;
const NPC_AYRILMA_GUCU = 2;
const NPC_KACMA_ETKI_MESAFESI = 300;
const NPC_KACMA_GUCU = 2.5;
const ARENA_MERKEZ_X = 960;
const ARENA_MERKEZ_Y = 590;
const ARENA_YARICAP_X = 560;
const ARENA_YARICAP_Y = 335;
const DERINLIK_MIN_ORAN = 0.82;
const DERINLIK_MAX_ORAN = 1.08;
const HAREKET_TUSLARI = new Set([
	"ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown",
	"KeyA", "KeyD", "KeyW", "KeyS"
]);

const oyunDurumu = {
	aktif: false,
	puan: 0,
	denge: 100,
	kalanSure: OYUN_SURESI,
	ziplamaBekleme: 0,
	ziplamaEfekti: 0,
	puanEfekti: 0,
	puanYazisiKalan: 0,
	puanYazisiX: 0,
	puanYazisiY: 0,
	dengeSesiBekleme: 0,
	dengeUyariKademesi: 0,
	oyuncuZiplamaKalan: 0,
	oyuncuSevinmeKalan: 0,
	hareketSekmeKalan: 0,
	hareketSekmeBekleme: 0,
	hareketYonX: 0,
	hareketYonY: 0,
	ziplamaSayisi: 0,
	kaybetmeKalan: 0,
	bitti: false
};

const nesneler = {
	denge: null,
	puan: null,
	sure: null,
	ziplama: null,
	joystick: null,
	oyuncu: null,
	oyuncuTabanX: 0,
	oyuncuTabanY: 0,
	oyuncuGenislik: 340,
	oyuncuYukseklik: 340,
	txtPuan: null,
	txtSure: null,
	txtBonus: null,
	ilkBoyutlar: null
};

const ziplamaDinleyicileri = new Set();
const digerCocuklar = [];
const basiliTuslar = new Set();
const isaretciHareketi = {
	aktif: false,
	pointerId: null,
	x: 0,
	y: 0
};
const joystickKontrol = {
	aktif: false,
	pointerId: null,
	x: 0,
	y: 0
};

function ArayuzDugmesineBasildi(runtime, e)
{
	const dugmeTurleri = [
		"btn_ham",
		"btn_anasayfa",
		"btn_ses",
		"btn_tamekran",
		"btn_Bilgi",
		"btn_popupKapat"
	];

	for (const tur of dugmeTurleri)
	{
		const nesneTuru = runtime.objects[tur];
		if (!nesneTuru)
			continue;

		for (const dugme of nesneTuru.getAllInstances())
		{
			if (!dugme.isVisible)
				continue;

			const [x, y] = dugme.layer.cssPxToLayer(e.clientX, e.clientY);
			if (dugme.containsPoint(x, y))
				return true;
		}
	}

	return false;
}

runOnStartup(async runtime =>
{
	runtime.addEventListener("beforeanylayoutstart", e =>
	{
		if (e.layout.name === OYUN_LAYOUT)
			OyunuBaslat(runtime);
		else
		{
			oyunDurumu.aktif = false;
			if (e.layout.name === "Bitis")
			{
				BitisSonuclariniGoster(runtime);
			}
			else
			{
				oyunDurumu.kaybetmeKalan = 0;
				oyunDurumu.bitti = false;
				oyunDurumu.oyuncuZiplamaKalan = 0;
				oyunDurumu.hareketSekmeKalan = 0;
				basiliTuslar.clear();
				isaretciHareketi.aktif = false;
				isaretciHareketi.pointerId = null;
				joystickKontrol.aktif = false;
				joystickKontrol.pointerId = null;
				joystickKontrol.x = 0;
				joystickKontrol.y = 0;
			}
		}
	});

	runtime.addEventListener("tick", () =>
	{
		BitisSonucGorselleriniGuncelle(runtime);
		OyunTick(runtime);
	});
	runtime.addEventListener("keydown", e =>
	{
		if (HAREKET_TUSLARI.has(e.code))
		{
			basiliTuslar.add(e.code);
			e.preventDefault?.();
		}

		if (!e.repeat && e.code === "Space")
		{
			e.preventDefault?.();
			ZiplamaIste(runtime);
		}
	});

	runtime.addEventListener("keyup", e =>
	{
		basiliTuslar.delete(e.code);
	});

	runtime.addEventListener("pointerdown", e =>
	{
		if (!oyunDurumu.aktif || !nesneler.oyuncu)
			return;

		// UI is handled by Construct Touch/EventSheet, never as gameplay input.
		if (ArayuzDugmesineBasildi(runtime, e))
			return;

		if (nesneler.joystick)
		{
			const [joystickX, joystickY] =
				nesneler.joystick.layer.cssPxToLayer(e.clientX, e.clientY);
			if (nesneler.joystick.containsPoint(joystickX, joystickY))
			{
				e.preventDefault?.();
				joystickKontrol.aktif = true;
				joystickKontrol.pointerId = e.pointerId;
				JoystickYonunuAyarla(joystickX, joystickY);
				return;
			}
		}

		const [x, y] = nesneler.oyuncu.layer.cssPxToLayer(e.clientX, e.clientY);
		if (nesneler.ziplama?.containsPoint(x, y))
		{
			ZiplamaIste(runtime);
			return;
		}

		isaretciHareketi.aktif = true;
		isaretciHareketi.pointerId = e.pointerId;
		isaretciHareketi.x = x;
		isaretciHareketi.y = y;
	});

	runtime.addEventListener("pointermove", e =>
	{
		if (joystickKontrol.aktif && e.pointerId === joystickKontrol.pointerId)
		{
			e.preventDefault?.();
			const [x, y] =
				nesneler.joystick.layer.cssPxToLayer(e.clientX, e.clientY);
			JoystickYonunuAyarla(x, y);
			return;
		}

		if (!isaretciHareketi.aktif || e.pointerId !== isaretciHareketi.pointerId || !nesneler.oyuncu)
			return;

		[isaretciHareketi.x, isaretciHareketi.y] =
			nesneler.oyuncu.layer.cssPxToLayer(e.clientX, e.clientY);
	});

	const IsaretciHareketiniBitir = e =>
	{
		if (e.pointerId === joystickKontrol.pointerId)
		{
			joystickKontrol.aktif = false;
			joystickKontrol.pointerId = null;
			joystickKontrol.x = 0;
			joystickKontrol.y = 0;
		}

		if (e.pointerId === isaretciHareketi.pointerId)
		{
			isaretciHareketi.aktif = false;
			isaretciHareketi.pointerId = null;
		}
	};
	runtime.addEventListener("pointerup", IsaretciHareketiniBitir);
	runtime.addEventListener("pointercancel", IsaretciHareketiniBitir);

	globalThis.TopalKargaGame = {
		addScore(miktar = 1)
		{
			if (!oyunDurumu.aktif)
				return oyunDurumu.puan;

			oyunDurumu.puan = Math.max(0, oyunDurumu.puan + Number(miktar || 0));
			oyunDurumu.puanEfekti = PUAN_EFEKT_SURESI;
			HudGuncelle();
			return oyunDurumu.puan;
		},

		setBalance(deger)
		{
			oyunDurumu.denge = Sinirla(Number(deger || 0), 0, 100);
			HudGuncelle();
			return oyunDurumu.denge;
		},

		changeBalance(miktar)
		{
			return this.setBalance(oyunDurumu.denge + Number(miktar || 0));
		},

		requestJump()
		{
			return ZiplamaIste(runtime);
		},

		subscribeJump(callback)
		{
			if (typeof callback !== "function")
				throw new TypeError("subscribeJump bir fonksiyon bekliyor.");

			ziplamaDinleyicileri.add(callback);
			return () => ziplamaDinleyicileri.delete(callback);
		},

		getState()
		{
			return {
				score: oyunDurumu.puan,
				balance: oyunDurumu.denge,
				timeLeft: oyunDurumu.kalanSure,
				jumpReady: oyunDurumu.ziplamaBekleme <= 0,
				jumpCount: oyunDurumu.ziplamaSayisi,
				active: oyunDurumu.aktif
			};
		}
	};
});

function OyunuBaslat(runtime)
{
	oyunDurumu.aktif = true;
	oyunDurumu.puan = 0;
	oyunDurumu.denge = 100;
	oyunDurumu.kalanSure = OYUN_SURESI;
	oyunDurumu.ziplamaBekleme = 0;
	oyunDurumu.ziplamaEfekti = 0;
	oyunDurumu.puanEfekti = 0;
	oyunDurumu.puanYazisiKalan = 0;
	oyunDurumu.dengeSesiBekleme = 0;
	oyunDurumu.dengeUyariKademesi = 0;
	oyunDurumu.oyuncuZiplamaKalan = 0;
	oyunDurumu.oyuncuSevinmeKalan = 0;
	oyunDurumu.hareketSekmeKalan = 0;
	oyunDurumu.hareketSekmeBekleme = 0;
	oyunDurumu.hareketYonX = 0;
	oyunDurumu.hareketYonY = 0;
	oyunDurumu.ziplamaSayisi = 0;
	oyunDurumu.kaybetmeKalan = 0;
	oyunDurumu.bitti = false;
	basiliTuslar.clear();
	isaretciHareketi.aktif = false;
	isaretciHareketi.pointerId = null;
	joystickKontrol.aktif = false;
	joystickKontrol.pointerId = null;
	joystickKontrol.x = 0;
	joystickKontrol.y = 0;

	nesneler.denge = runtime.objects.denge.getFirstInstance();
	nesneler.puan = runtime.objects.puan.getFirstInstance();
	nesneler.sure = runtime.objects.sure.getFirstInstance();
	nesneler.ziplama = runtime.objects.ziplama.getFirstInstance();
	nesneler.joystick = runtime.objects.joystick.getFirstInstance();
	nesneler.oyuncu = runtime.objects.oyuncu.getFirstInstance();
	nesneler.oyuncuTabanX = nesneler.oyuncu.x;
	nesneler.oyuncuTabanY = nesneler.oyuncu.y;
	const oyuncuOrani = Math.abs(nesneler.oyuncu.width / nesneler.oyuncu.height);
	const boyutReferansi = runtime.objects.digerCocuk.getFirstInstance();
	nesneler.oyuncuYukseklik = boyutReferansi ?
		Math.abs(boyutReferansi.height) * OYUNCU_BOYUT_CARPANI :
		Math.abs(nesneler.oyuncu.height);
	nesneler.oyuncuGenislik = nesneler.oyuncuYukseklik * oyuncuOrani;
	nesneler.txtPuan = runtime.objects.txtPuan.getFirstInstance();
	nesneler.txtSure = runtime.objects.txtSure.getFirstInstance();
	nesneler.txtBonus = runtime.objects.txtBonus.getFirstInstance();

	nesneler.ilkBoyutlar = {
		denge: [nesneler.denge.width, nesneler.denge.height],
		joystick: [nesneler.joystick.width, nesneler.joystick.height],
		puan: [nesneler.puan.width, nesneler.puan.height],
		sure: [nesneler.sure.width, nesneler.sure.height],
		ziplama: [nesneler.ziplama.width, nesneler.ziplama.height]
	};

	nesneler.denge.opacity = DENGE_PASIF_OPAKLIK;
	nesneler.denge.angle = 0;
	nesneler.joystick.opacity = 0.82;
	nesneler.puan.opacity = 1;
	nesneler.sure.opacity = 1;
	nesneler.ziplama.opacity = 1;
	nesneler.txtBonus.opacity = 0;
	OyuncuAnimasyonunuAyarla("bekleme");
	DigerCocuklariBaslat(runtime);
	OyuncuGorseliniAyarla();
	KarakterDerinliginiGuncelle();
	HudGuncelle();
}


function BitisSonuclariniGoster(runtime)
{
	const baslik = runtime.objects.txtBitisBaslik?.getFirstInstance();
	const mesaj = runtime.objects.txtBitisMesaj?.getFirstInstance();
	const puanMetni = runtime.objects.txtBitisPuan?.getFirstInstance();
	const sureMetni = runtime.objects.txtBitisSure?.getFirstInstance();
	const basarili = oyunDurumu.puan >= 50;

	if (baslik)
		baslik.text = basarili ? "TEBRİKLER!" : "OYUN BİTTİ";

	if (mesaj)
		mesaj.text = basarili ? "HARİKA OYNADIN!" : "TEKRAR DENE!";

	if (puanMetni)
	{
		const puan = String(Math.floor(oyunDurumu.puan)).padStart(3, "0");
		puanMetni.text = `[stroke=#fff4ce][color=#102f50]${puan}[/color][/stroke]`;
	}

	if (sureMetni)
	{
		const sure = SureMetni(oyunDurumu.kalanSure);
		sureMetni.text = `[stroke=#fff4ce][color=#102f50]${sure}[/color][/stroke]`;
	}

	BitisSonucGorselleriniGuncelle(runtime);
}

function BitisSonucGorselleriniGuncelle(runtime)
{
	if (runtime.layout.name !== "Bitis")
		return;

	const kart = runtime.objects.tebrikler?.getFirstInstance();
	if (!kart)
		return;

	const bazKart = { x: 960, y: 385, width: 1100, height: 715 };
	const oranX = kart.width / bazKart.width;
	const oranY = kart.height / bazKart.height;
	const fontOrani = Math.min(oranX, oranY);
	const alanlar = [
		["txtBitisBaslik", 620, 95, 680, 90, 58],
		["txtBitisMesaj", 650, 185, 620, 58, 30],
		["txtBitisPuan", 630, 500, 285, 90, 58],
		["txtBitisSure", 1010, 500, 285, 90, 58]
	];

	for (const [tur, x, y, genislik, yukseklik, font] of alanlar)
	{
		const metin = runtime.objects[tur]?.getFirstInstance();
		if (!metin)
			continue;

		metin.x = kart.x + (x - bazKart.x) * oranX;
		metin.y = kart.y + (y - bazKart.y) * oranY;
		metin.width = genislik * oranX;
		metin.height = yukseklik * oranY;
		metin.fontSize = font * fontOrani;
	}
}

function OyunTick(runtime)
{
	if (!oyunDurumu.aktif)
	{
		if (oyunDurumu.kaybetmeKalan > 0)
		{
			oyunDurumu.kaybetmeKalan =
				Math.max(0, oyunDurumu.kaybetmeKalan - runtime.dt);
			if (oyunDurumu.kaybetmeKalan <= 0)
				runtime.goToLayout("Bitis");
		}
		return;
	}

	const dt = runtime.dt;
	oyunDurumu.kalanSure = Math.max(0, oyunDurumu.kalanSure - dt);
	oyunDurumu.ziplamaBekleme = Math.max(0, oyunDurumu.ziplamaBekleme - dt);
	oyunDurumu.ziplamaEfekti = Math.max(0, oyunDurumu.ziplamaEfekti - dt);
	oyunDurumu.puanEfekti = Math.max(0, oyunDurumu.puanEfekti - dt);
	oyunDurumu.puanYazisiKalan = Math.max(0, oyunDurumu.puanYazisiKalan - dt);
	oyunDurumu.dengeSesiBekleme = Math.max(0, oyunDurumu.dengeSesiBekleme - dt);
	oyunDurumu.oyuncuZiplamaKalan = Math.max(0, oyunDurumu.oyuncuZiplamaKalan - dt);
	oyunDurumu.oyuncuSevinmeKalan = Math.max(0, oyunDurumu.oyuncuSevinmeKalan - dt);
	oyunDurumu.hareketSekmeKalan = Math.max(0, oyunDurumu.hareketSekmeKalan - dt);
	oyunDurumu.hareketSekmeBekleme = Math.max(0, oyunDurumu.hareketSekmeBekleme - dt);

	OyuncuyuGuncelle(runtime);
	DengeyiGuncelle(runtime);
	if (!oyunDurumu.aktif)
		return;
	DigerCocuklariGuncelle(runtime);
	KarakterDerinliginiGuncelle();
	YakalamalariKontrolEt(runtime);
	ZiplamaGorseliniGuncelle();
	JoystickGorseliniGuncelle();
	PuanGorseliniGuncelle();
	PuanYazisiniGuncelle();
	SureGorseliniGuncelle(runtime);
	HudGuncelle();

	if (oyunDurumu.kalanSure <= 0 && !oyunDurumu.bitti)
	{
		oyunDurumu.bitti = true;
		oyunDurumu.aktif = false;
		runtime.goToLayout("Bitis");
	}
}

function ZiplamaIste(runtime)
{
	if (!oyunDurumu.aktif || oyunDurumu.ziplamaBekleme > 0 ||
		oyunDurumu.oyuncuSevinmeKalan > 0)
		return false;

	oyunDurumu.ziplamaBekleme = ZIPLAMA_BEKLEME;
	oyunDurumu.ziplamaEfekti = ZIPLAMA_EFEKT_SURESI;
	oyunDurumu.oyuncuZiplamaKalan = OYUNCU_ZIPLAMA_SURESI;
	oyunDurumu.ziplamaSayisi++;
	OyuncuAnimasyonunuAyarla("ziplama", true);
	runtime.callFunction("ZiplamaSesi");

	const olay = {
		runtime,
		jumpCount: oyunDurumu.ziplamaSayisi,
		timeLeft: oyunDurumu.kalanSure
	};

	for (const callback of ziplamaDinleyicileri)
	{
		try
		{
			callback(olay);
		}
		catch (error)
		{
			console.error("Zıplama dinleyicisi hata verdi:", error);
		}
	}

	return true;
}

function HareketYonunuAl()
{
	let x = 0;
	let y = 0;

	if (basiliTuslar.has("ArrowLeft") || basiliTuslar.has("KeyA")) x--;
	if (basiliTuslar.has("ArrowRight") || basiliTuslar.has("KeyD")) x++;
	if (basiliTuslar.has("ArrowUp") || basiliTuslar.has("KeyW")) y--;
	if (basiliTuslar.has("ArrowDown") || basiliTuslar.has("KeyS")) y++;

	if (x === 0 && y === 0 && joystickKontrol.aktif)
	{
		x = joystickKontrol.x;
		y = joystickKontrol.y;
	}

	if (x === 0 && y === 0 && isaretciHareketi.aktif)
	{
		x = isaretciHareketi.x - nesneler.oyuncuTabanX;
		y = isaretciHareketi.y - nesneler.oyuncuTabanY;

		if (Math.hypot(x, y) < 24)
			return [0, 0];
	}

	const uzunluk = Math.hypot(x, y);
	return uzunluk > 0 ? [x / uzunluk, y / uzunluk] : [0, 0];
}

function JoystickYonunuAyarla(x, y)
{
	const dx = x - nesneler.joystick.x;
	const dy = y - nesneler.joystick.y;
	const uzaklik = Math.hypot(dx, dy);
	const yaricap =
		Math.min(Math.abs(nesneler.joystick.width), Math.abs(nesneler.joystick.height)) * 0.42;
	const oluBolge = yaricap * 0.14;

	if (uzaklik <= oluBolge)
	{
		joystickKontrol.x = 0;
		joystickKontrol.y = 0;
		return;
	}

	joystickKontrol.x = dx / uzaklik;
	joystickKontrol.y = dy / uzaklik;
}

function JoystickGorseliniGuncelle()
{
	if (!nesneler.joystick)
		return;

	const [ilkGenislik, ilkYukseklik] = nesneler.ilkBoyutlar.joystick;
	const oran = joystickKontrol.aktif ? 1.05 : 1;
	nesneler.joystick.width = ilkGenislik * oran;
	nesneler.joystick.height = ilkYukseklik * oran;
	nesneler.joystick.opacity = joystickKontrol.aktif ? 1 : 0.82;
}

function OyuncuyuArenadaSinirla()
{
	const dx = nesneler.oyuncuTabanX - ARENA_MERKEZ_X;
	const dy = nesneler.oyuncuTabanY - ARENA_MERKEZ_Y;
	const uzaklik = Math.sqrt(
		(dx * dx) / (ARENA_YARICAP_X * ARENA_YARICAP_X) +
		(dy * dy) / (ARENA_YARICAP_Y * ARENA_YARICAP_Y)
	);

	if (uzaklik > 1)
	{
		nesneler.oyuncuTabanX = ARENA_MERKEZ_X + dx / uzaklik;
		nesneler.oyuncuTabanY = ARENA_MERKEZ_Y + dy / uzaklik;
	}
}

function DerinlikOlceginiAl(y)
{
	const uzakY = ARENA_MERKEZ_Y - ARENA_YARICAP_Y;
	const yakinY = ARENA_MERKEZ_Y + ARENA_YARICAP_Y;
	const ilerleme = Sinirla((y - uzakY) / (yakinY - uzakY), 0, 1);
	return DERINLIK_MIN_ORAN +
		(DERINLIK_MAX_ORAN - DERINLIK_MIN_ORAN) * ilerleme;
}

function OyuncuyuGuncelle(runtime)
{
	if (!nesneler.oyuncu)
		return;

	if (oyunDurumu.oyuncuSevinmeKalan > 0)
	{
		OyuncuAnimasyonunuAyarla("sevinme");
		OyuncuGorseliniAyarla();
		return;
	}

	const [istenenYonX, istenenYonY] = HareketYonunuAl();
	const yonVar = istenenYonX !== 0 || istenenYonY !== 0;

	if (oyunDurumu.oyuncuZiplamaKalan <= 0 &&
		oyunDurumu.hareketSekmeKalan <= 0 &&
		oyunDurumu.hareketSekmeBekleme <= 0 && yonVar)
	{
		oyunDurumu.hareketYonX = istenenYonX;
		oyunDurumu.hareketYonY = istenenYonY;
		oyunDurumu.hareketSekmeKalan = OYUNCU_SEKME_SURESI;
		OyuncuAnimasyonunuAyarla("ziplama", true);
	}

	if (oyunDurumu.hareketSekmeKalan > 0)
	{
		const sekmeHizi = OYUNCU_SEKME_MESAFESI / OYUNCU_SEKME_SURESI;
		nesneler.oyuncuTabanX += oyunDurumu.hareketYonX * sekmeHizi * runtime.dt;
		nesneler.oyuncuTabanY += oyunDurumu.hareketYonY * sekmeHizi * runtime.dt;
		OyuncuyuArenadaSinirla();

		if (oyunDurumu.hareketYonX < -0.05)
			nesneler.oyuncu.width = -nesneler.oyuncuGenislik;
		else if (oyunDurumu.hareketYonX > 0.05)
			nesneler.oyuncu.width = nesneler.oyuncuGenislik;
	}
	else if (oyunDurumu.hareketSekmeBekleme <= 0 && yonVar && oyunDurumu.oyuncuZiplamaKalan <= 0)
	{
		oyunDurumu.hareketSekmeBekleme = OYUNCU_SEKME_BEKLEMESI;
	}

	let yukseklik = 0;
	if (oyunDurumu.oyuncuZiplamaKalan > 0)
	{
		const ilerleme = 1 - oyunDurumu.oyuncuZiplamaKalan / OYUNCU_ZIPLAMA_SURESI;
		yukseklik = Math.sin(Math.PI * ilerleme) * OYUNCU_ZIPLAMA_YUKSEKLIGI;
	}
	else if (oyunDurumu.hareketSekmeKalan > 0)
	{
		const ilerleme = 1 - oyunDurumu.hareketSekmeKalan / OYUNCU_SEKME_SURESI;
		yukseklik = Math.sin(Math.PI * ilerleme) * OYUNCU_SEKME_YUKSEKLIGI;
	}
	else if (nesneler.oyuncu.animationName !== "bekleme")
	{
		OyuncuAnimasyonunuAyarla("bekleme");
	}

	OyuncuGorseliniAyarla(yukseklik);
}

function OyuncuGorseliniAyarla(yukseklik = 0)
{
	const yonIsareti = nesneler.oyuncu.width < 0 ? -1 : 1;
	const derinlikOrani = DerinlikOlceginiAl(nesneler.oyuncuTabanY);
	nesneler.oyuncu.width = yonIsareti * nesneler.oyuncuGenislik * derinlikOrani;
	nesneler.oyuncu.height = nesneler.oyuncuYukseklik * derinlikOrani;
	nesneler.oyuncu.x = nesneler.oyuncuTabanX;
	nesneler.oyuncu.y = nesneler.oyuncuTabanY - yukseklik;
}

function OyuncuAnimasyonunuAyarla(animasyon, yenidenBaslat = false)
{
	if (!nesneler.oyuncu)
		return;

	if (nesneler.oyuncu.animationName === animasyon)
	{
		if (yenidenBaslat)
			nesneler.oyuncu.startAnimation("beginning");
		return;
	}

	nesneler.oyuncu.setAnimation(animasyon, "beginning");
}
function DengeAktifMi()
{
	return oyunDurumu.oyuncuZiplamaKalan > 0 ||
		oyunDurumu.hareketSekmeKalan > 0 ||
		oyunDurumu.hareketSekmeBekleme > 0 ||
		oyunDurumu.oyuncuSevinmeKalan > 0;
}

function DengeUyariKademesiniAl()
{
	if (oyunDurumu.denge <= DENGE_KIRMIZI_ESIGI) return 3;
	if (oyunDurumu.denge <= DENGE_SARI_ESIGI) return 2;
	if (oyunDurumu.denge <= DENGE_ILK_UYARI_ESIGI) return 1;
	return 0;
}

function DengeyiGuncelle(runtime)
{
	if (!nesneler.denge) return;
	const aktif = DengeAktifMi();
	const degisim = aktif ? DENGE_TOPARLANMA_HIZI : -DENGE_AZALMA_HIZI;
	oyunDurumu.denge = Sinirla(oyunDurumu.denge + degisim * runtime.dt, 0, 100);
	const kademe = DengeUyariKademesiniAl();
	const [ilkGenislik, ilkYukseklik] = nesneler.ilkBoyutlar.denge;
	if (aktif)
	{
		const salinim = Math.sin(runtime.gameTime * Math.PI * 5);
		const nabiz = 1 + 0.025 * Math.abs(salinim);
		nesneler.denge.opacity = DENGE_AKTIF_OPAKLIK;
		nesneler.denge.angle = salinim * 0.035;
		nesneler.denge.width = ilkGenislik * nabiz;
		nesneler.denge.height = ilkYukseklik * nabiz;
	}
	else
	{
		const risk = 1 - oyunDurumu.denge / 100;
		const hiz = 4.5 + kademe * 2.2;
		const uyari = Math.sin(runtime.gameTime * Math.PI * hiz);
		const nabiz = 1 + (0.025 + kademe * 0.02) * Math.abs(uyari);
		nesneler.denge.opacity = DENGE_PASIF_OPAKLIK + 0.25 * Math.abs(uyari);
		nesneler.denge.angle = uyari * (0.012 + kademe * 0.022);
		nesneler.denge.width = ilkGenislik * nabiz;
		nesneler.denge.height = ilkYukseklik * nabiz;
		if (kademe !== oyunDurumu.dengeUyariKademesi)
			oyunDurumu.dengeSesiBekleme = 0;
		if (kademe > 0 && oyunDurumu.dengeSesiBekleme <= 0)
		{
			runtime.callFunction(DENGE_SES_FONKSIYONLARI[kademe]);
			oyunDurumu.dengeSesiBekleme = DENGE_SES_ARALIKLARI[kademe];
		}
	}
	oyunDurumu.dengeUyariKademesi = kademe;
	if (oyunDurumu.denge <= 0) OyunuDengeKaybiylaBitir();
}

function OyunuDengeKaybiylaBitir()
{
	if (oyunDurumu.bitti)
		return;

	oyunDurumu.bitti = true;
	oyunDurumu.aktif = false;
	oyunDurumu.kaybetmeKalan = DENGE_KAYBETME_GECIKMESI;
	oyunDurumu.oyuncuZiplamaKalan = 0;
	oyunDurumu.hareketSekmeKalan = 0;
	basiliTuslar.clear();
	OyuncuAnimasyonunuAyarla("sendeleme", true);
	nesneler.denge.opacity = 1;
	nesneler.denge.angle = 0;
	nesneler.denge.colorRgb = [1, 0.2, 0.2];
}

function RastgeleArenaDisNoktasi()
{
	const aci = Math.random() * Math.PI * 2;
	return [
		ARENA_MERKEZ_X + Math.cos(aci) * ARENA_YARICAP_X * 1.08,
		ARENA_MERKEZ_Y + Math.sin(aci) * ARENA_YARICAP_Y * 1.08
	];
}

function RastgeleArenaNoktasi(oran = 0.82)
{
	const aci = Math.random() * Math.PI * 2;
	const yaricap = Math.sqrt(Math.random()) * oran;
	return [
		ARENA_MERKEZ_X + Math.cos(aci) * ARENA_YARICAP_X * yaricap,
		ARENA_MERKEZ_Y + Math.sin(aci) * ARENA_YARICAP_Y * yaricap
	];
}

function DigerCocukAnimasyonunuAyarla(cocuk, animasyon, yenidenBaslat = false)
{
	const ad = cocuk.prefix + "-" + animasyon;
	if (cocuk.instance.animationName === ad)
	{
		if (yenidenBaslat)
			cocuk.instance.startAnimation("beginning");
		return;
	}
	cocuk.instance.setAnimation(ad, "beginning");
}

function DigerCocuklariBaslat(runtime)
{
	digerCocuklar.length = 0;
	const instances = runtime.objects.digerCocuk.getAllInstances();
	for (const instance of instances)
	{
		const prefix = instance.animationName.split("-")[0];
		const [hedefX, hedefY] = RastgeleArenaNoktasi();
		const cocuk = {
			instance,
			prefix,
			x: instance.x,
			y: instance.y,
			hedefX,
			hedefY,
			hiz: NPC_MIN_HIZ + Math.random() * (NPC_MAX_HIZ - NPC_MIN_HIZ),
			genislik: Math.abs(instance.width),
			yukseklik: Math.abs(instance.height),
			yakalanmaKalan: 0,
			disaridanGiriyor: false
		};
		instance.opacity = 1;
		DigerCocukOlceginiAyarla(cocuk);
		DigerCocukAnimasyonunuAyarla(cocuk, "kosma");
		digerCocuklar.push(cocuk);
	}
}

function DigerCocukOlceginiAyarla(cocuk, yonX = 0)
{
	let yonIsareti = cocuk.instance.width < 0 ? -1 : 1;
	if (yonX < -0.05)
		yonIsareti = -1;
	else if (yonX > 0.05)
		yonIsareti = 1;

	const oran = DerinlikOlceginiAl(cocuk.y);
	cocuk.instance.width = yonIsareti * cocuk.genislik * oran;
	cocuk.instance.height = cocuk.yukseklik * oran;
}

function DigerCocukYonunuAl(cocuk, hedefYonX, hedefYonY)
{
	let yonX = hedefYonX;
	let yonY = hedefYonY;

	for (const diger of digerCocuklar)
	{
		if (diger === cocuk)
			continue;

		let dx = cocuk.x - diger.x;
		let dy = cocuk.y - diger.y;
		let uzaklik = Math.hypot(dx, dy);
		if (uzaklik >= NPC_AYRILMA_ETKI_MESAFESI)
			continue;

		if (uzaklik < 0.001)
		{
			dx = Math.cos(cocuk.x + cocuk.y);
			dy = Math.sin(cocuk.x + cocuk.y);
			uzaklik = 1;
		}

		const guc =
			(1 - uzaklik / NPC_AYRILMA_ETKI_MESAFESI) * NPC_AYRILMA_GUCU;
		yonX += dx / uzaklik * guc;
		yonY += dy / uzaklik * guc;
	}

	let oyuncudanX = cocuk.x - nesneler.oyuncuTabanX;
	let oyuncudanY = cocuk.y - nesneler.oyuncuTabanY;
	let oyuncuUzakligi = Math.hypot(oyuncudanX, oyuncudanY);
	if (oyuncuUzakligi < NPC_KACMA_ETKI_MESAFESI)
	{
		if (oyuncuUzakligi < 0.001)
		{
			oyuncudanX = cocuk.x - ARENA_MERKEZ_X || 1;
			oyuncudanY = cocuk.y - ARENA_MERKEZ_Y;
			oyuncuUzakligi = Math.max(1, Math.hypot(oyuncudanX, oyuncudanY));
		}

		const guc = 0.75 +
			(1 - oyuncuUzakligi / NPC_KACMA_ETKI_MESAFESI) * NPC_KACMA_GUCU;
		yonX += oyuncudanX / oyuncuUzakligi * guc;
		yonY += oyuncudanY / oyuncuUzakligi * guc;
	}

	const uzunluk = Math.max(0.001, Math.hypot(yonX, yonY));
	return [yonX / uzunluk, yonY / uzunluk];
}

function DigerCocuguArenadaSinirla(cocuk)
{
	const yaricapX = ARENA_YARICAP_X * 0.88;
	const yaricapY = ARENA_YARICAP_Y * 0.88;
	const dx = cocuk.x - ARENA_MERKEZ_X;
	const dy = cocuk.y - ARENA_MERKEZ_Y;
	const oran = Math.sqrt((dx * dx) / (yaricapX * yaricapX) +
		(dy * dy) / (yaricapY * yaricapY));

	if (cocuk.disaridanGiriyor)
	{
		if (oran <= 0.92) cocuk.disaridanGiriyor = false;
		return;
	}

	if (oran > 1)
	{
		cocuk.x = ARENA_MERKEZ_X + dx / oran;
		cocuk.y = ARENA_MERKEZ_Y + dy / oran;
	}
}

function DigerCocuklariAyir()
{
	for (let i = 0; i < digerCocuklar.length; i++)
	{
		for (let j = i + 1; j < digerCocuklar.length; j++)
		{
			const a = digerCocuklar[i];
			const b = digerCocuklar[j];
			const aHareketli = a.yakalanmaKalan <= 0;
			const bHareketli = b.yakalanmaKalan <= 0;
			if (!aHareketli && !bHareketli)
				continue;

			let dx = b.x - a.x;
			let dy = b.y - a.y;
			let uzaklik = Math.hypot(dx, dy);
			if (uzaklik >= NPC_AYRILMA_MESAFESI)
				continue;

			if (uzaklik < 0.001)
			{
				dx = Math.cos(i * 2.1 + j);
				dy = Math.sin(i * 2.1 + j);
				uzaklik = 1;
			}

			const itme = NPC_AYRILMA_MESAFESI - uzaklik;
			const payA = aHareketli ? (bHareketli ? 0.5 : 1) : 0;
			const payB = bHareketli ? (aHareketli ? 0.5 : 1) : 0;
			a.x -= dx / uzaklik * itme * payA;
			a.y -= dy / uzaklik * itme * payA;
			b.x += dx / uzaklik * itme * payB;
			b.y += dy / uzaklik * itme * payB;
			DigerCocuguArenadaSinirla(a);
			DigerCocuguArenadaSinirla(b);
		}
	}

	for (const cocuk of digerCocuklar)
	{
		cocuk.instance.x = cocuk.x;
		cocuk.instance.y = cocuk.y;
		DigerCocukOlceginiAyarla(cocuk);
	}
}

function KarakterDerinliginiGuncelle()
{
	const karakterler = digerCocuklar.map(cocuk => ({
		instance: cocuk.instance,
		y: cocuk.y
	}));

	if (nesneler.oyuncu)
	{
		karakterler.push({
			instance: nesneler.oyuncu,
			y: nesneler.oyuncuTabanY
		});
	}

	karakterler.sort((a, b) => a.y - b.y);
	for (const karakter of karakterler)
		karakter.instance.moveToTop();
}

function DigerCocuklariGuncelle(runtime)
{
	for (const cocuk of digerCocuklar)
	{
		if (cocuk.yakalanmaKalan > 0)
		{
			cocuk.yakalanmaKalan = Math.max(0, cocuk.yakalanmaKalan - runtime.dt);
			cocuk.instance.opacity = 0.55 + 0.45 * Math.abs(Math.sin(runtime.gameTime * Math.PI * 6));
			if (cocuk.yakalanmaKalan <= 0)
			{
				[cocuk.x, cocuk.y] = RastgeleArenaDisNoktasi();
				[cocuk.hedefX, cocuk.hedefY] = RastgeleArenaNoktasi(0.58);
				cocuk.disaridanGiriyor = true;
				cocuk.instance.x = cocuk.x;
				cocuk.instance.y = cocuk.y;
				cocuk.instance.opacity = 1;
				DigerCocukOlceginiAyarla(cocuk);
				DigerCocukAnimasyonunuAyarla(cocuk, "kosma", true);
			}
			continue;
		}

		let dx = cocuk.hedefX - cocuk.x;
		let dy = cocuk.hedefY - cocuk.y;
		let uzaklik = Math.hypot(dx, dy);
		if (uzaklik < 28)
		{
			[cocuk.hedefX, cocuk.hedefY] = RastgeleArenaNoktasi();
			dx = cocuk.hedefX - cocuk.x;
			dy = cocuk.hedefY - cocuk.y;
			uzaklik = Math.max(1, Math.hypot(dx, dy));
		}
		let yonX = dx / uzaklik;
		let yonY = dy / uzaklik;
		if (!cocuk.disaridanGiriyor)
			[yonX, yonY] = DigerCocukYonunuAl(cocuk, yonX, yonY);
		cocuk.x += yonX * cocuk.hiz * runtime.dt;
		cocuk.y += yonY * cocuk.hiz * runtime.dt;
		DigerCocuguArenadaSinirla(cocuk);
		cocuk.instance.x = cocuk.x;
		cocuk.instance.y = cocuk.y;
		DigerCocukOlceginiAyarla(cocuk, yonX);
	}

	DigerCocuklariAyir();
}

function YakalamalariKontrolEt(runtime)
{
	const oyuncuSekiyor = oyunDurumu.oyuncuZiplamaKalan > 0 ||
		oyunDurumu.hareketSekmeKalan > 0 ||
		oyunDurumu.hareketSekmeBekleme > 0;
	if (!oyuncuSekiyor)
		return;
	for (const cocuk of digerCocuklar)
	{
		if (cocuk.yakalanmaKalan > 0)
			continue;
		const uzaklik = Math.hypot(cocuk.x - nesneler.oyuncuTabanX, cocuk.y - nesneler.oyuncuTabanY);
		const gorselTemasMesafesi =
			(Math.abs(nesneler.oyuncu.width) + Math.abs(cocuk.instance.width)) *
			NPC_YAKALAMA_GORSEL_ORANI;
		const yakalamaMesafesi =
			Math.max(NPC_YAKALAMA_MESAFESI, gorselTemasMesafesi);
		if (uzaklik <= yakalamaMesafesi)
		{
			cocuk.yakalanmaKalan = NPC_YAKALANMA_SURESI;
			DigerCocukAnimasyonunuAyarla(cocuk, "sendeleme", true);
			const yon = cocuk.instance.width < 0 ? -1 : 1;
			const derinlik = DerinlikOlceginiAl(cocuk.y);
			cocuk.instance.width = yon * cocuk.genislik * derinlik * NPC_SENDELEME_BOYUT_DUZELTME;
			cocuk.instance.height = cocuk.yukseklik * derinlik * NPC_SENDELEME_BOYUT_DUZELTME;
			oyunDurumu.oyuncuSevinmeKalan = OYUNCU_SEVINME_SURESI;
			oyunDurumu.oyuncuZiplamaKalan = 0;
			oyunDurumu.hareketSekmeKalan = 0;
			OyuncuAnimasyonunuAyarla("sevinme", true);
			globalThis.TopalKargaGame.addScore(10);
			PuanYazisiniBaslat(cocuk.x, cocuk.y - Math.abs(cocuk.instance.height) * 0.72);
			runtime.callFunction("PuanSesi");
		}
	}
}

function ZiplamaGorseliniGuncelle()
{
	const [ilkGenislik, ilkYukseklik] = nesneler.ilkBoyutlar.ziplama;
	let oran = 1;

	if (oyunDurumu.ziplamaEfekti > 0)
	{
		const ilerleme = 1 - oyunDurumu.ziplamaEfekti / ZIPLAMA_EFEKT_SURESI;
		oran = 1 - 0.12 * Math.sin(Math.PI * ilerleme);
	}

	nesneler.ziplama.width = ilkGenislik * oran;
	nesneler.ziplama.height = ilkYukseklik * oran;
	nesneler.ziplama.opacity = oyunDurumu.ziplamaBekleme > 0 ? 0.72 : 1;
}

function PuanGorseliniGuncelle()
{
	const [ilkGenislik, ilkYukseklik] = nesneler.ilkBoyutlar.puan;
	let oran = 1;

	if (oyunDurumu.puanEfekti > 0)
	{
		const ilerleme = 1 - oyunDurumu.puanEfekti / PUAN_EFEKT_SURESI;
		oran = 1 + 0.08 * Math.sin(Math.PI * ilerleme);
	}

	nesneler.puan.width = ilkGenislik * oran;
	nesneler.puan.height = ilkYukseklik * oran;
	nesneler.txtPuan.fontSize = oyunDurumu.puanEfekti > 0 ? 36 : 30;
}

function PuanYazisiniBaslat(x, y)
{
	oyunDurumu.puanYazisiKalan = PUAN_YAZISI_SURESI;
	oyunDurumu.puanYazisiX = x;
	oyunDurumu.puanYazisiY = y;
	nesneler.txtBonus.text = "[stroke=#71370b][b]+10[/b][/stroke]";
}

function PuanYazisiniGuncelle()
{
	if (!nesneler.txtBonus) return;
	if (oyunDurumu.puanYazisiKalan <= 0) { nesneler.txtBonus.opacity = 0; return; }
	const ilerleme = 1 - oyunDurumu.puanYazisiKalan / PUAN_YAZISI_SURESI;
	nesneler.txtBonus.x = oyunDurumu.puanYazisiX;
	nesneler.txtBonus.y = oyunDurumu.puanYazisiY - 85 * ilerleme;
	nesneler.txtBonus.opacity = Math.min(1, (1 - ilerleme) * 2.5);
	nesneler.txtBonus.fontSize = 46 + 12 * Math.sin(Math.PI * ilerleme);
	nesneler.txtBonus.angle = Math.sin(Math.PI * ilerleme) * -0.08;
}

function SureGorseliniGuncelle(runtime)
{
	const [ilkGenislik, ilkYukseklik] = nesneler.ilkBoyutlar.sure;

	if (oyunDurumu.kalanSure <= 10)
	{
		const nabiz = 1 + 0.035 * Math.sin(runtime.gameTime * Math.PI * 4);
		nesneler.sure.width = ilkGenislik * nabiz;
		nesneler.sure.height = ilkYukseklik * nabiz;
		nesneler.sure.colorRgb = [1, 0.48, 0.35];
		nesneler.txtSure.fontColor = [1, 0.62, 0.38];
	}
	else
	{
		nesneler.sure.width = ilkGenislik;
		nesneler.sure.height = ilkYukseklik;
		nesneler.sure.colorRgb = [1, 1, 1];
		nesneler.txtSure.fontColor = [1, 0.86, 0.64];
	}
}

function HudGuncelle()
{
	if (!nesneler.txtPuan)
		return;

	const puanMetni = String(Math.floor(oyunDurumu.puan)).padStart(3, "0");
	nesneler.txtPuan.text = `[stroke=#3b210f]${puanMetni}[/stroke]`;
	nesneler.txtSure.text = `[stroke=#3b210f]${SureMetni(oyunDurumu.kalanSure)}[/stroke]`;

	const kademe = DengeUyariKademesiniAl();
	if (kademe <= 1)
		nesneler.denge.colorRgb = [1, 1, 1];
	else if (kademe === 2)
		nesneler.denge.colorRgb = [1, 0.78, 0.18];
	else
		nesneler.denge.colorRgb = [1, 0.24, 0.18];
}

function SureMetni(kalanSure)
{
	const toplamSaniye = Math.max(0, Math.ceil(kalanSure));
	const dakika = Math.floor(toplamSaniye / 60);
	const saniye = toplamSaniye % 60;
	return `${String(dakika).padStart(2, "0")}:${String(saniye).padStart(2, "0")}`;
}

function Sinirla(deger, alt, ust)
{
	return Math.min(ust, Math.max(alt, deger));
}
