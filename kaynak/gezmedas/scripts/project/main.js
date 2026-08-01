
// Import any other script files here, e.g.:
import { tasyerles } from "./tasyerles.js";

// Ekranda şık bir panel göstermek için yardımcı fonksiyon
function showPanel(mesaj, sureMs = 2500) {
	// Eğer ekranda zaten açık bir panel varsa, önce onu temizle
	const eskiPanel = document.getElementById("oyunPaneli");
	if (eskiPanel && eskiPanel.parentNode) {
		eskiPanel.parentNode.removeChild(eskiPanel);
	}

	const panel = document.createElement("div");
	panel.id = "oyunPaneli"; // Her zaman tek bir panel olması için ID veriyoruz
	panel.style.position = "absolute";
	panel.style.top = "50%";
	panel.style.left = "50%";
	panel.style.transform = "translate(-50%, -50%)";
	panel.style.backgroundColor = "rgba(0, 0, 0, 0.85)";
	panel.style.color = "#FFFFFF";
	panel.style.padding = "20px 40px";
	panel.style.borderRadius = "15px";
	panel.style.fontSize = "36px";
	panel.style.fontFamily = "sans-serif";
	panel.style.fontWeight = "bold";
	panel.style.zIndex = "9999";
	panel.style.textAlign = "center";
	panel.style.pointerEvents = "none";
	panel.style.boxShadow = "0 8px 16px rgba(0,0,0,0.5)";
	panel.innerText = mesaj;
	
	document.body.appendChild(panel);
	
	setTimeout(() => {
		if (panel.parentNode) panel.parentNode.removeChild(panel);
	}, sureMs);
}

// Oyun sonu için özel 960x540 ebatlarında Tebrikler ve Skor paneli
function showEndGamePanel(puan, sureBonusu, onReplayClick) {
	const eskiPanel = document.getElementById("oyunPaneli");
	if (eskiPanel && eskiPanel.parentNode) {
		eskiPanel.parentNode.removeChild(eskiPanel);
	}

	const panel = document.createElement("div");
	panel.id = "oyunPaneli";
	panel.style.position = "absolute";
	panel.style.top = "50%";
	panel.style.left = "50%";
	panel.style.transform = "translate(-50%, -50%)";
	panel.style.width = "960px";
	panel.style.height = "540px";
	panel.style.backgroundColor = "rgba(0, 0, 0, 0.95)";
	panel.style.color = "#FFD700"; // Altın Sarısı
	panel.style.borderRadius = "20px";
	panel.style.display = "flex";
	panel.style.flexDirection = "column";
	panel.style.alignItems = "center";
	panel.style.justifyContent = "center";
	panel.style.zIndex = "9999";
	panel.style.boxShadow = "0 10px 40px rgba(0,0,0,0.8)";
	
	const title = document.createElement("h1");
	title.innerText = "TEBRİKLER!";
	title.style.fontSize = "80px";
	title.style.margin = "0 0 20px 0";
	title.style.fontFamily = "sans-serif";
	panel.appendChild(title);
	
	const scoreText = document.createElement("h2");
	scoreText.innerText = "Puan: " + puan;
	scoreText.style.fontSize = "50px";
	scoreText.style.color = "#FFFFFF";
	scoreText.style.margin = "0 0 10px 0";
	scoreText.style.fontFamily = "sans-serif";
	panel.appendChild(scoreText);
	
	const timeText = document.createElement("p");
	timeText.innerText = "(Süre Bonusu: +" + sureBonusu + ")";
	timeText.style.fontSize = "24px";
	timeText.style.color = "#AAAAAA";
	timeText.style.margin = "0 0 50px 0";
	timeText.style.fontFamily = "sans-serif";
	panel.appendChild(timeText);
	
	const replayBtn = document.createElement("button");
	replayBtn.innerText = "TEKRAR OYNA";
	replayBtn.style.padding = "20px 50px";
	replayBtn.style.fontSize = "32px";
	replayBtn.style.fontWeight = "bold";
	replayBtn.style.backgroundColor = "#4CAF50"; // Yeşil buton
	replayBtn.style.color = "white";
	replayBtn.style.border = "none";
	replayBtn.style.borderRadius = "15px";
	replayBtn.style.cursor = "pointer";
	replayBtn.style.fontFamily = "sans-serif";
	
	// Hover efekti
	replayBtn.onmouseover = () => { replayBtn.style.backgroundColor = "#45a049"; };
	replayBtn.onmouseout = () => { replayBtn.style.backgroundColor = "#4CAF50"; };
	
	// Tıklama olayı
	replayBtn.onclick = () => {
		if (panel.parentNode) panel.parentNode.removeChild(panel);
		onReplayClick();
	};
	
	panel.appendChild(replayBtn);
	document.body.appendChild(panel);
}

// 8-bit (Retro) Taş Sesi Üreten Ses Motoru (Web Audio API)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function play8BitStoneSound() {
	if (audioCtx.state === 'suspended') audioCtx.resume();
	const osc = audioCtx.createOscillator();
	const gain = audioCtx.createGain();
	
	// 8-bit hissiyatı için kare dalga
	osc.type = 'square'; 
	// Çarpma / tık sesi efekti için frekansı aniden düşür
	osc.frequency.setValueAtTime(600, audioCtx.currentTime); 
	osc.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.1); 
	
	// Sesi kısarak bitir
	gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
	gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
	
	osc.connect(gain);
	gain.connect(audioCtx.destination);
	
	osc.start();
	osc.stop(audioCtx.currentTime + 0.1);
}

runOnStartup(async runtime =>
{
	// Code to run on the loading screen.
	// Note layouts, objects etc. are not yet available.
	
	runtime.addEventListener("beforeprojectstart", () => OnBeforeProjectStart(runtime));
});

let lastLayoutName = "";
const movingStones = []; // Animasyonla hareket edecek taşları tutacağımız dizi
let tasSecildi = false; // Kullanıcının bir taş seçip seçmediğini tutan değişken
let secilenTas = null; // Hangi taşın seçildiğini tutar
let tasFirlatiliyor = false; // Taşın havada olma durumu
let firlatmaZamani = 0; // Fırlatma animasyonunun o anki zamanı
let firlatmaSuresi = 1.0; // Her fırlatışta 3 ile 5 sn arası rastgele belirlenecek toplam süre
let buFirlatistaToplananTas = 0; // O anki fırlatışta toplanan taş sayısı
let toplamToplananTas = 0; // Görev boyunca toplanan toplam taş sayısı
let asama = 1; // Oyunun aşaması (1 taş, 2 taş, 3 taş, 4 taş)
let hedeflenenTasSayisi = 1; // O anki fırlatmada en fazla kaç taş toplanabileceği
let mevcutFirlatmaAsamasi = 1; // Fırlatma anındaki geçerli aşamayı hatırlar
let sagElBaslangicY = 0; // Sağ elin fırlatma anındaki orijinal Y konumu
let kalanSure = 180.0; // 3 dakikalık geri sayım (saniye cinsinden)
let oyunBitti = false; // Süre dolduğunda veya oyun kazanıldığında oyunu durdurmak için
let toplamPuan = 0; // Oyuncunun topladığı puan

async function OnBeforeProjectStart(runtime)
{
	// Code to run just before 'On start of layout' on
	// the first layout. Loading has finished and initial
	// instances are created and available to use here.
	
	runtime.addEventListener("tick", () => Tick(runtime));
	
	// Ekrana tıklandığında (veya dokunulduğunda) çalışacak kod
	window.addEventListener("pointerdown", e => {
		// Tıklanılan ekran koordinatlarını oyun içi koordinatlara (Layer 0 baz alınarak) çevirelim
		const layer = runtime.layout.getLayer(0); 
		const [lx, ly] = layer.cssPxToLayer(e.clientX, e.clientY);
		
		// Ana Menü (Kapak) Ekranındaysak
		if (runtime.layout.name === "1_kapak") {
			const btnBasla = runtime.objects.btn_basla?.getFirstInstance();
			if (btnBasla && btnBasla.containsPoint(lx, ly)) {
				// Başla butonuna tıklandıysa oyunu aç
				runtime.goToLayout("3_oyun");
				return;
			}
		}
		
		// Eğer oyun ekranında değilsek (örn: kapaktaysak), aşağıdaki oyun içi kodları çalıştırma
		if (runtime.layout.name !== "3_oyun") return;
		
		// Önce fırlat butonuna tıklanıp tıklanmadığını kontrol edelim
		const btnFirlat = runtime.objects.btn_firlat.getFirstInstance();
		if (btnFirlat && btnFirlat.containsPoint(lx, ly)) {
			// Eğer oyun bittiyse (süre bitti vs) veya elde taş yoksa hiçbir şey yapma
			if (oyunBitti) return;
			
			// Eğer elde bir taş varsa ve halihazırda fırlatılmıyorsa fırlatmayı başlat
			if (secilenTas && !tasFirlatiliyor) {
				// Tüm taşlar toplandıysa fırlatmaya gerek yok
				if (toplamToplananTas >= 4) return;
				
				// Elin orijinal konumunu kaydedelim ki fırlatma animasyonunda geri dönebilsin
				const sagEl = runtime.objects.sagEl.getFirstInstance();
				if (sagEl) {
					sagElBaslangicY = sagEl.y;
				}
				
				tasFirlatiliyor = true;
				firlatmaZamani = 0;
				buFirlatistaToplananTas = 0; // Yeni fırlatmada sayacı sıfırla
				mevcutFirlatmaAsamasi = asama; // Bu fırlatıştaki kuralları belirlemek için aşamayı hafızaya al
				
				// Bu fırlatıştaki hedeflenen taş sayısını bulalım:
				// Aşama numarası (ör: 2) ile kalan taş sayısından hangisi küçükse o kadar toplanacak.
				hedeflenenTasSayisi = Math.min(asama, 4 - toplamToplananTas);
				
				// Taş fırlatma süresi, toplanacak taş sayısına göre değişsin (Min 2, Max 5 saniye)
				// 1 taş hedefleniyorsa = 2 saniye
				// 4 taş hedefleniyorsa = 5 saniye
				firlatmaSuresi = hedeflenenTasSayisi + 1;
			}
			return; // Butona tıklandıysa aşağıdaki taş seçme işlemlerini yapma
		}
		
		// Sahnedeki tüm taşları bir diziye koyalım
		const taslar = [
			runtime.objects.tas1.getFirstInstance(),
			runtime.objects.tas2.getFirstInstance(),
			runtime.objects.tas3.getFirstInstance(),
			runtime.objects.tas4.getFirstInstance(),
			runtime.objects.tas5.getFirstInstance()
		];
		
		// Hangi taşa tıklandığını bulalım
		for (const tas of taslar) {
			if (tas && tas.containsPoint(lx, ly)) {
				// Oyun bittiyse (süre dolduysa vb.) taş seçilemesin
				if (oyunBitti) break;
				
				// Sağ elde olan (şu an fırlatılan) taşa veya zaten toplanmış taşlara tekrar tıklanmasını engelleyelim
				if (tas === secilenTas) break;
				// Sol ele giden (toplanan) taşı tekrar seçemesin
				const zatenToplandiMi = movingStones.find(m => m.tas === tas) || (tas.x === (runtime.objects.solEl.getFirstInstance()?.getImagePointX(0)));

				if (!tasSecildi) {
					// DURUM 1: Henüz hiçbir taş seçilmediyse (Oyun başı), tıklanan taş sagEl'e gitsin
					const sagEl = runtime.objects.sagEl.getFirstInstance();
					if (sagEl) {
						showPanel(asama + " Taş Toplama Başladı!", 2000);
						console.log(asama + " taş toplama başladı!");
						
						tasSecildi = true;
						secilenTas = tas; // Hangi taşı seçtiğimizi hafızaya alalım
						
						const hedefoX = sagEl.getImagePointX(0);
						const hedefoY = sagEl.getImagePointY(0);
						
						const mevcutHareket = movingStones.find(m => m.tas === tas);
						if (mevcutHareket) {
							mevcutHareket.hedefX = hedefoX;
							mevcutHareket.hedefY = hedefoY;
							mevcutHareket.hedefObje = "sagEl";
						} else {
							movingStones.push({ tas: tas, hedefX: hedefoX, hedefY: hedefoY, hedefObje: "sagEl" });
						}
					}
				} else if (tasFirlatiliyor && !zatenToplandiMi) {
					// DURUM 2: İlk taş havadaysa (fırlatılıyorsa) ve taş henüz toplanmadıysa solEl'e gitsin
					// KURAL: Her fırlatışta hedeflenen (aşama limitli) sayıda taş alınabilir!
					if (buFirlatistaToplananTas < hedeflenenTasSayisi) {
						const solEl = runtime.objects.solEl.getFirstInstance();
						if (solEl) {
							buFirlatistaToplananTas++;
							toplamToplananTas++; // Genel toplanan miktarını artır
							toplamPuan += 100; // Her toplanan taş için 100 puan ver
							
							// Taşların sol elde üst üste binip tek taş gibi görünmemesi için rastgele bir dağınıklık (offset) ekliyoruz
							const daginiklikX = (Math.random() - 0.5) * 70; // -35 ile +35 piksel arası sapma
							const daginiklikY = (Math.random() - 0.5) * 70; // -35 ile +35 piksel arası sapma
							
							const hedefoX = solEl.getImagePointX(0) + daginiklikX;
							const hedefoY = solEl.getImagePointY(0) + daginiklikY;
							
							const mevcutHareket = movingStones.find(m => m.tas === tas);
							if (mevcutHareket) {
								mevcutHareket.hedefX = hedefoX;
								mevcutHareket.hedefY = hedefoY;
								mevcutHareket.hedefObje = "solEl";
							} else {
								movingStones.push({ tas: tas, hedefX: hedefoX, hedefY: hedefoY, hedefObje: "solEl" });
							}
						}
					}
				}
				// Eğer ne ilk durum ne de ikinci durum geçerliyse (örn. fırlatma bittiyse), hiçbir şey yapma (kilitli)
				
				break; // Bir taşa tıkladıysak döngüden çık
			}
		}
	});
}

function Tick(runtime)
{
	// Sahne değişimini algıla
	if (runtime.layout.name !== lastLayoutName) {
		lastLayoutName = runtime.layout.name;
		
		// Eğer yeni sahne "3_oyun" ise taşları yerleştir ve seçimi sıfırla
		if (lastLayoutName === "3_oyun") {
			asama = 1; // Oyuna baştan başlanıyor
			tasSecildi = false; 
			secilenTas = null;
			tasFirlatiliyor = false;
			firlatmaZamani = 0;
			toplamToplananTas = 0; 
			movingStones.length = 0;
			kalanSure = 180.0; // 3 dakikaya sıfırla
			oyunBitti = false; // Oyun durumunu aktif hale getir
			toplamPuan = 0; // Yeni oyunda puanı sıfırla
			tasyerles(runtime, movingStones);
			
			// Oyun ilk başladığında bilgilendirme mesajı ver
			setTimeout(() => {
				showPanel("Oyun Başladı!\nÖnce Sağ Elin İçin Bir Taş Seç!", 3500);
			}, 500);
		}
	}
	
	// Fırlat butonunun aktiflik (tıklanabilirlik) durumuna göre saydamlığını (opacity) ayarla
	const btnFirlat = runtime.objects.btn_firlat.getFirstInstance();
	if (btnFirlat) {
		// Butonun aktif olma şartı: Sağ elde taş olması, fırlatma animasyonunda olmaması ve aşamanın henüz bitmemiş olması
		const butonAktif = (secilenTas !== null && !tasFirlatiliyor && toplamToplananTas < 4 && !oyunBitti);
		btnFirlat.opacity = butonAktif ? 1.0 : 0.5;
	}
	
	// SÜRE YÖNETİMİ
	if (lastLayoutName === "3_oyun" && asama <= 4 && !oyunBitti) {
		kalanSure -= runtime.dt; // Her tick'te süreyi eksilt
		
		if (kalanSure <= 0) {
			kalanSure = 0;
			oyunBitti = true; // Oyunu durdur
			showPanel("SÜRE BİTTİ!\nZamanında Yetişemediniz. Oyun Başa Dönüyor...", 3500);
			
			setTimeout(() => {
				// Sahneyi yeniden başlatmak için değişkeni boşaltıyoruz (Tick döngüsü en başa döner)
				lastLayoutName = ""; 
			}, 3500);
		}
		
		// Ekranda süreyi gösteren "sure" veya "TextSure" Text nesnesini güncelle
		const txtSure = runtime.objects.sure?.getFirstInstance() || runtime.objects.TextSure?.getFirstInstance();
		if (txtSure) {
			const dk = Math.floor(kalanSure / 60);
			const sn = Math.floor(kalanSure % 60);
			const formatliSure = (dk < 10 ? "0" + dk : dk) + ":" + (sn < 10 ? "0" + sn : sn);
			txtSure.text = formatliSure;
		}
	}
	
	// Ekranda hangi bölümde olduğumuzu gösteren "bolum" yazısını (Text nesnesi) güncelle
	const txtBolum = runtime.objects.bolum?.getFirstInstance();
	if (txtBolum) {
		if (asama > 4) {
			txtBolum.text = "Harika";
		} else {
			txtBolum.text = asama + "'ler";
		}
	}
	
	// Ekranda güncel Puanı "puan" veya "TextPuan" Text nesnesine yazdır
	const txtPuan = runtime.objects.puan?.getFirstInstance() || runtime.objects.TextPuan?.getFirstInstance();
	if (txtPuan) {
		txtPuan.text = toplamPuan.toString();
	}
	
	// Animasyonlu hareket eden taşların güncellenmesi
	for (let i = movingStones.length - 1; i >= 0; i--) {
		const hareket = movingStones[i];
		const tas = hareket.tas;
		
		if (hareket.hedefObje === "dagilim") {
			hareket.gecenZaman += runtime.dt;
			const t = Math.min(1, hareket.gecenZaman / hareket.sure);
			
			// X için doğrusal interpolasyon
			tas.x = hareket.baslangicX + (hareket.hedefX - hareket.baslangicX) * t;
			
			// Y için parabola (yukarı doğru kavis)
			// Zıplama yüksekliği = hareket.yukseklik
			const arc = 4 * hareket.yukseklik * t * (1 - t);
			const linearY = hareket.baslangicY + (hareket.hedefY - hareket.baslangicY) * t;
			tas.y = linearY - arc;
			
			if (t >= 1) {
				tas.x = hareket.hedefX;
				tas.y = hareket.hedefY;
				movingStones.splice(i, 1);
			}
			continue;
		}

		// Yumuşak hız (lerp) hesaplaması - Kare hızından bağımsız sabit ivme
		const ivme = 8; // Hızı buradan değiştirebilirsiniz, sayı büyüdükçe hızlanır
		const lerpCarpani = 1 - Math.exp(-ivme * runtime.dt);
		
		tas.x += (hareket.hedefX - tas.x) * lerpCarpani;
		tas.y += (hareket.hedefY - tas.y) * lerpCarpani;
		
		// Eğer hedefe çok yaklaştıysa tam üzerine oturt ve listeden çıkar
		const dx = tas.x - hareket.hedefX;
		const dy = tas.y - hareket.hedefY;
		if (dx * dx + dy * dy < 2) {
			tas.x = hareket.hedefX;
			tas.y = hareket.hedefY;
			
			// Eğer taş sol ele (solEl) yerleştiyse 8-bit taş sesini çal
			if (hareket.hedefObje === "solEl") {
				play8BitStoneSound();
			}
			
			movingStones.splice(i, 1);
		}
	}
	
	// Fırlatma animasyonu (Yukarı çıkıp elin içine geri inme)
	if (tasFirlatiliyor && secilenTas) {
		firlatmaZamani += runtime.dt;
		
		const sagEl = runtime.objects.sagEl.getFirstInstance();
		if (sagEl) {
			// --- SAĞ EL (FIRLATMA) ANİMASYONU ---
			// Fırlatmanın ilk 0.4 saniyesinde sağ el hızlıca yukarı fırlayıp aşağı insin
			const elHareketSuresi = 0.4;
			if (firlatmaZamani <= elHareketSuresi) {
				const elAci = (firlatmaZamani / elHareketSuresi) * Math.PI;
				const elYukseklik = Math.sin(elAci) * 70; // El 70 piksel yukarı zıplar
				sagEl.y = sagElBaslangicY - elYukseklik;
			} else {
				// Hareket bitince el orijinal yerine tam otursun
				sagEl.y = sagElBaslangicY;
			}
			
			// --- TAŞ ANİMASYONU ---
			if (firlatmaZamani <= firlatmaSuresi) {
				// 0 ile 1 arasında bir değer elde edip PI ile çarparak yarım bir sinüs dalgası oluşturuyoruz
				const aci = (firlatmaZamani / firlatmaSuresi) * Math.PI;
				
				// Sinüs dalgası 0'dan başlar, 1'e kadar çıkar ve tekrar 0'a iner. 
				// Yüksekliği 2 katına çıkardık: 800 piksel
				const yukseklik = Math.sin(aci) * 800; 
				
				// X pozisyonunu hep elde tut, Y pozisyonunu elden 'yukseklik' kadar yukarı (eksi Y yönü) çek
				secilenTas.x = sagEl.getImagePointX(0);
				secilenTas.y = sagEl.getImagePointY(0) - yukseklik;
			} else {
				// Süre dolduğunda fırlatmayı bitir ve tam elin içine oturt
				tasFirlatiliyor = false;
				secilenTas.x = sagEl.getImagePointX(0);
				secilenTas.y = sagEl.getImagePointY(0);
				
				// KURALLARIN KONTROLÜ (Fırlatma Bittiğinde)
				let hata = false;
				let hataMesaji = "";
				
				if (mevcutFirlatmaAsamasi === 1) {
					if (buFirlatistaToplananTas !== 1) {
						hata = true;
						hataMesaji = "Tek taş toplamalısınız!";
					}
				} else if (mevcutFirlatmaAsamasi === 2) {
					if (buFirlatistaToplananTas !== 2) {
						hata = true;
						hataMesaji = "İkili aşamada taşları 2'şer 2'şer toplamalısınız!";
					}
				} else if (mevcutFirlatmaAsamasi === 3) {
					if (buFirlatistaToplananTas !== 1 && buFirlatistaToplananTas !== 3) {
						hata = true;
						hataMesaji = "Üçlü aşamada ya 3 taş ya da 1 taş toplamalısınız!";
					}
				} else if (mevcutFirlatmaAsamasi === 4) {
					if (buFirlatistaToplananTas !== 4) {
						hata = true;
						hataMesaji = "Dörtlü aşamada 4 taşı tek seferde toplamalısınız!";
					}
				}
				
				if (hata) {
					showPanel(hataMesaji + "\n\nOyun Başa Dönüyor...", 3500);
					// Oyunu en başa sıfırla
					setTimeout(() => {
						lastLayoutName = ""; // Bu hile ile bir sonraki tick'te oyun kendi kendini tamamen sıfırlar
					}, 3500);
				} else {
					// Hata yoksa, fırlatma başarılı! Aşama bitti mi kontrol et:
					if (toplamToplananTas >= 4) {
						asama++;
						if (asama > 4) {
							oyunBitti = true; // Kazanıldı
							
							// Kalan süreyi saniyeye dönüştürüp (zaten saniye cinsinden tutuyoruz) 5 ile çarp ve puana ekle
							const sureBonusu = Math.floor(kalanSure) * 5;
							toplamPuan += sureBonusu;
							
							setTimeout(() => { 
								showEndGamePanel(toplamPuan, sureBonusu, () => {
									// "Tekrar Oyna" butonuna basıldığında oyunu tamamen sıfırla
									lastLayoutName = "";
								});
							}, 500);
						} else {
							setTimeout(() => { 
								showPanel("Harika!\nŞimdi " + asama + " taş toplamaya geçiyorsunuz.", 3000); 
								// Sahneyi sonraki aşama için sıfırlayalım
								movingStones.length = 0;
								tasSecildi = false;
								secilenTas = null;
								tasFirlatiliyor = false;
								toplamToplananTas = 0;
								// Süre baştan başlamasın (oyun zor olsun diye), sadece taşlar sıfırlansın
								tasyerles(runtime, movingStones);
							}, 500);
						}
					}
				}
			}
		}
	}
}
