export function tasyerles(runtime, movingStones) {
    // bg_oyun nesnesinin ilk örneğini alalım
    const bg_oyun_instances = runtime.objects.bg_oyun.getAllInstances();
    if (bg_oyun_instances.length === 0) {
        console.warn("bg_oyun bulunamadı!");
        return;
    }
    const bg_oyun = bg_oyun_instances[0];

    // sağ eli alalım (dağılımın başlayacağı nokta)
    const sagEl_instances = runtime.objects.sagEl.getAllInstances();
    const sagEl = sagEl_instances.length > 0 ? sagEl_instances[0] : null;

    // Taş örneklerini alalım (tas1 den tas5 e kadar)
    const taslar = [];
    taslar.push(runtime.objects.tas1.getFirstInstance());
    taslar.push(runtime.objects.tas2.getFirstInstance());
    taslar.push(runtime.objects.tas3.getFirstInstance());
    taslar.push(runtime.objects.tas4.getFirstInstance());
    taslar.push(runtime.objects.tas5.getFirstInstance());

    // 1 den 5 e kadar olan image point indekslerini içeren dizi
    let noktalar = [1, 2, 3, 4, 5];

    // Noktaları rastgele karıştıralım (Fisher-Yates Shuffle)
    for (let i = noktalar.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [noktalar[i], noktalar[j]] = [noktalar[j], noktalar[i]];
    }

    // Karıştırılmış image pointlere taşları yerleştirelim
    for (let i = 0; i < 5; i++) {
        const tas = taslar[i];
        if (tas) {
            const pointIndex = noktalar[i];
            
            // bg_oyun'un ilgili image point'inin X ve Y koordinatlarını alalım (hedef)
            const pX = bg_oyun.getImagePointX(pointIndex);
            const pY = bg_oyun.getImagePointY(pointIndex);
            
            if (sagEl && movingStones) {
                // Taşlar başlangıçta sağ elde belirsin
                const basX = sagEl.getImagePointX(0);
                const basY = sagEl.getImagePointY(0);
                tas.x = basX;
                tas.y = basY;
                
                // Dağılım için movingStones dizisine fiziksel fırlatma objesi ekleyelim
                // Her taşa ufak rastgele bir süre (0.6 - 1.0 sn arası) ve rastgele yükseklik (200 - 400 px arası) verelim
                movingStones.push({
                    tas: tas,
                    hedefX: pX,
                    hedefY: pY,
                    hedefObje: "dagilim",
                    baslangicX: basX,
                    baslangicY: basY,
                    sure: 0.6 + Math.random() * 0.4,
                    gecenZaman: 0,
                    yukseklik: 200 + Math.random() * 200
                });
            } else {
                // Eğer sagEl veya movingStones yoksa eski usul direkt yerleştir
                tas.x = pX;
                tas.y = pY;
            }
        } else {
            console.warn(`tas${i + 1} nesnesi bulunamadı!`);
        }
    }
}
