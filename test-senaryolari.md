# n11.com Test Senaryoları: Arama → Ürün Detayı → Sepete Ekleme

**Gözlenen sütunu hakkında:** ARM-01, ARM-02 ve ARM-03 senaryoları 26.11.2026'da canlı sitede Playwright ile koşuldu (`tests/n11.spec.ts`, Chromium, görünür tarayıcı) ve gözlemler ilgili satırlara işlendi. Diğer senaryolar henüz koşulmadığı için "Gözlenen Davranış" sütunları bilerek boş (`—`). Testi koşan kişi doldurmalı.
**Varsayım:** Otomatik tamamlamanın kaç karakterde başladığı, maksimum adet ve arama kutusunun karakter sınırı gibi sayılar n11'de doğrulanmadı. Bunlar **[DOĞRULANACAK]** etiketiyle işaretli.

**Genel ön koşullar:** Masaüstü tarayıcı (Chrome, son sürüm), `https://www.n11.com`. Çerez bildirimi kapatılmış olmalı. Aksi belirtilmedikçe giriş yapılmamış, sepeti boş bir kullanıcı.

---

## 1. Arama (ARM)

| ID | Tür | Senaryo / Adımlar | Test Verisi | Beklenen Sonuç | Gözlenen Davranış |
|---|---|---|---|---|---|
| ARM-01 | Pozitif | Arama kutusuna geçerli bir kelime yazılır, Ara butonuna tıklanır | `laptop` | Arama sonuç sayfası açılır. Ürün listesi ve sonuç sayısı görünür. Arama kutusunda `laptop` yazmaya devam eder. Ürün adları aranan kelimeyle ilgilidir. | **Geçti (26.11.2026).** Ayrı bir "Ara" butonu yok. Başlıktaki kutuya tıklanınca bir arama katmanı açılıyor ve arama, katmandaki büyüteç ikonuyla yapıldı. `/arama?q=laptop` açıldı. Başlık (h1): "laptop". Bilgi metni: "Laptop için sonuçları listeledik." İlk sayfada 20 ürün kartı listelendi. Arama kutusunda "laptop \| 1.109.685 ürün" yazıyor. Ürün adlarının çoğunda "laptop" kelimesi geçmiyor (ör. "Lenovo Ideapad Slim 3 …"), bu yüzden ilgililik kelime eşleşmesiyle doğrulanamadı; ilk sonuçlar görsel olarak dizüstü bilgisayar. |
| ARM-02 | Pozitif | Arama Enter tuşuyla yapılır | `laptop` | ARM-01 ile aynı sonuç ve aynı URL oluşur | **Geçti (26.11.2026).** Enter ile arama, ikonla aramayla aynı URL'yi (`/arama?q=laptop`) ve aynı başlığı verdi. Başlık metninin sonunda fazladan bir boşluk var ("laptop "). Görünür bir etkisi yok, ancak metni birebir karşılaştıran testleri bozuyor. |
| ARM-03 | Pozitif | Marka ve model içeren çok kelimeli arama yapılır | `iphone 15` | İlk sonuçlar iPhone 15 ürünleridir | **Kısmen uyumlu; otomatik test geçti (26.11.2026).** `/arama?q=iphone+15` açıldı. 1–2. sonuçlar iPhone 15 (256 GB, 128 GB). 3–6. sonuçlar başka modeller: iPhone 13 Pro Max, iPhone 14, iPhone 13, iPhone 13 Pro. 7–8. sonuçlar aksesuar (powerbank, kılıf). Testte kullanılan ölçüt: ilk sonuç iPhone 15 olmalı, ilk 5 sonucun hepsi iPhone olmalı. Bu ölçüt sağlandı. "İlk sonuçların hepsi iPhone 15" beklentisi ise tam karşılanmıyor. |
| ARM-04 | Pozitif | Türkçe karakter ve büyük/küçük harf duyarlılığı denenir | `çanta`, `ÇANTA`, `canta` | Üç arama da benzer ve ilgili sonuçlar döndürür, hata oluşmaz | — |
| ARM-05 | Pozitif | Kelime yazılırken otomatik tamamlama önerileri beklenir, bir öneriye tıklanır | `sams` | Öneri listesi açılır. Seçilen önerinin sonuç sayfasına gidilir. | — |
| ARM-06 | Pozitif | Sonuç sayfasında "Fiyat: Artan" sıralaması seçilir | `laptop` | Ürünler fiyata göre artan sırada listelenir | — |
| ARM-07 | Negatif | Arama kutusu boşken Ara butonuna tıklanır | (boş) | Arama yapılmaz, sayfa yerinde kalır (ya da anlamlı bir yönlendirme olur). Hata sayfası açılmaz. | — |
| ARM-08 | Negatif | Kutuya sadece boşluk yazılıp aranır | `"     "` | ARM-07 ile aynı davranış | — |
| ARM-09 | Negatif | Anlamsız bir kelime aranır | `xqzwkjhq123` | "Sonuç bulunamadı" türünde bir mesaj çıkar, öneri veya alternatif sunulabilir. Boş beyaz sayfa ya da 500 hatası olmaz. | — |
| ARM-10 | Negatif | Script enjeksiyonu denenir | `<script>alert(1)</script>` | Script çalışmaz, alert açılmaz. Metin sayfada kaçışlanmış (escaped) olarak görünür. | — |
| ARM-11 | Negatif | SQL benzeri bir girdi aranır | `' OR 1=1 --` | Sunucu hatası olmaz. Normal "sonuç yok" ekranı ya da düz metin araması sonucu gelir. | — |
| ARM-12 | Negatif | Sadece özel karakterlerle arama yapılır | `%%%&&&###` | Uygulama çökmez, kullanıcıya anlamlı bir sonuç veya mesaj gösterilir | — |
| ARM-13 | Sınır | Tek karakterle arama yapılır | `a` | Arama ya çalışır ya da kullanıcı bilgilendirilir. Hata oluşmaz. | — |
| ARM-14 | Sınır | Otomatik tamamlamanın başladığı karakter eşiği test edilir (eşik−1, eşik) | `s`, `sa` **[DOĞRULANACAK]** | Eşiğin altında öneri çıkmaz, eşikte öneri listesi açılır | — |
| ARM-15 | Sınır | Çok uzun bir metin aranır | 255, 256 ve 1000 karakterlik metin | Girdi ya sınırda kesilir (maxlength) ya da sunucu düzgün yanıt verir. 414/500 hatası olmaz. | — |
| ARM-16 | Sınır | Başında ve sonunda boşluk olan kelime aranır | `"  laptop  "` | Boşluklar kırpılır, sonuç ARM-01 ile aynıdır | — |
| ARM-17 | Sınır | Sayfalamada son sayfaya gidilir, sonra URL'de sayfa numarası aralık dışı bir değere çekilir | `?pg=<son>`, `?pg=9999`, `?pg=0`, `?pg=-1` | Son sayfa düzgün yüklenir. Aralık dışı değerlerde ilk ya da son sayfaya yönlendirme olur veya "sonuç yok" çıkar. Hata sayfası açılmaz. | — |

## 2. Ürün Detayı (URN)

| ID | Tür | Senaryo / Adımlar | Test Verisi | Beklenen Sonuç | Gözlenen Davranış |
|---|---|---|---|---|---|
| URN-01 | Pozitif | Arama sonuçlarındaki ilk ürüne tıklanır | `laptop` araması | Ürün detay sayfası açılır. Ürün adı, fiyat, satıcı, görseller ve "Sepete Ekle" butonu görünür. | — |
| URN-02 | Pozitif | Listede ve detayda görünen ad ile fiyat karşılaştırılır | URN-01'deki ürün | Ürün adı ve fiyat iki sayfada birebir aynıdır | — |
| URN-03 | Pozitif | Varyantlı bir üründe beden veya renk seçilir | Bedenli bir giyim ürünü | Seçim görsel olarak işaretlenir. Fiyat, stok ve görsel gerekiyorsa güncellenir. | — |
| URN-04 | Pozitif | Görsel galerisinde ileri/geri gezinilir, görsel büyütülür | Birden fazla görseli olan ürün | Görseller değişir, büyütme açılır ve kapanır | — |
| URN-05 | Pozitif | "Diğer satıcılar" bölümü açılır | Birden fazla satıcısı olan ürün | Satıcılar fiyatlarıyla listelenir, satıcı seçilebilir | — |
| URN-06 | Pozitif | Detay URL'si yeni sekmede doğrudan açılır | URN-01'deki URL | Aynı ürün sayfası eksiksiz yüklenir | — |
| URN-07 | Negatif | Geçersiz veya kaldırılmış bir ürün URL'si açılır | `/urun/olmayan-urun-000000` | 404 ya da "ürün bulunamadı" sayfası çıkar, ana sayfa veya arama yönlendirmesi sunulur | — |
| URN-08 | Negatif | Stokta olmayan bir ürünün detayı açılır | Tükenmiş bir ürün | "Tükendi" bilgisi görünür. Sepete Ekle pasiftir ya da "Gelince haber ver" seçeneğine dönüşür. | — |
| URN-09 | Sınır | Varyantı olmayan ürün açılır | Tek seçenekli ürün | Varyant seçimi istenmez, Sepete Ekle doğrudan aktiftir | — |
| URN-10 | Sınır | Varyantlardan yalnızca biri stokta olan ürün açılır | Tek bedeni kalmış ürün | Stokta olmayan varyantlar pasif ya da üstü çizili görünür, yalnızca stoktaki varyant seçilebilir | — |
| URN-11 | Sınır | Çok uzun adlı bir ürün açılır | 150 karakterden uzun başlıklı ürün | Başlık taşmadan sarılır ya da kısaltılır, sayfa düzeni bozulmaz | — |

## 3. Sepete Ekleme (SEP)

| ID | Tür | Senaryo / Adımlar | Test Verisi | Beklenen Sonuç | Gözlenen Davranış |
|---|---|---|---|---|---|
| SEP-01 | Pozitif | Misafir kullanıcı detay sayfasından ürünü sepete ekler | Varyantsız, stokta olan ürün | Başarı bildirimi veya mini sepet açılır. Sepet ikonundaki sayı 0'dan 1'e çıkar. | — |
| SEP-02 | Pozitif | Sepet sayfasına gidilir | SEP-01'in devamı | Doğru ürün, doğru satıcı, adet 1 görünür. Birim fiyat detaydakiyle aynı, toplam birim fiyata eşittir. | — |
| SEP-03 | Pozitif | Aynı ürün iki kez sepete eklenir | Aynı ürün ve satıcı | Tek satırda adet 2 görünür (ya da sitenin kuralı neyse). Toplam = 2 × birim fiyat. | — |
| SEP-04 | Pozitif | İki farklı ürün sepete eklenir | Ürün A ve Ürün B | Sepette 2 satır olur. Toplam A ile B'nin fiyat toplamına eşittir. | — |
| SEP-05 | Pozitif | Varyant seçilip sepete eklenir | Beden: M | Sepette seçilen varyant (M) görünür | — |
| SEP-06 | Pozitif | Sepette adet "+" ile artırılır | Adet 1'den 2'ye | Adet ve toplam tutar anında güncellenir | — |
| SEP-07 | Pozitif | Sepetten ürün silinir | Tek ürünlü sepet | Ürün kaldırılır, "Sepetiniz boş" mesajı çıkar, ikon sayısı 0 olur | — |
| SEP-08 | Pozitif | Giriş yapmış kullanıcı ürün ekler, çıkış yapıp tekrar girer | Test hesabı | Sepetteki ürün oturumlar arasında korunur | — |
| SEP-09 | Pozitif | Ürün eklendikten sonra sayfa yenilenir veya yeni sekme açılır | SEP-01'in devamı | Sepet içeriği korunur | — |
| SEP-10 | Negatif | Zorunlu varyant seçilmeden Sepete Ekle'ye tıklanır | Bedenli ürün, seçim yok | Ürün eklenmez. "Lütfen beden seçiniz" türünde bir uyarı çıkar, sepet sayısı değişmez. | — |
| SEP-11 | Negatif | Tükenmiş bir ürün sepete eklenmeye çalışılır | Stokta olmayan ürün | Ekleme mümkün olmaz ya da açık bir hata mesajı gösterilir | — |
| SEP-12 | Negatif | Sepetteki adet alanına geçersiz değer yazılır | `0`, `-1`, `abc`, `1.5` | Değer reddedilir ya da geçerli değere (1) döner. 0 girilirse ürün silinir veya onay istenir. Toplam negatif ya da NaN olmaz. | — |
| SEP-13 | Negatif | Ekleme sırasında bağlantı kesilir | DevTools'ta "Offline" | Kullanıcıya hata bildirilir. Sepet sayısı yanlışlıkla artmaz. | — |
| SEP-14 | Sınır | Adet 1'deyken "−" butonuna basılır | Adet 1 | "−" butonu pasiftir ya da ürünü silme onayı ister. Adet 0 veya negatif olmaz. | — |
| SEP-15 | Sınır | Adet, satıcının izin verdiği maksimuma çıkarılır, sonra bir artırılır | max ve max+1 **[DOĞRULANACAK]** | max kabul edilir. max+1'de "En fazla X adet alabilirsiniz" uyarısı çıkar, adet max'ta kalır. | — |
| SEP-16 | Sınır | Adet, mevcut stok sayısına çıkarılır, sonra bir artırılır | stok ve stok+1 | Stok kadarı kabul edilir. stok+1'de stok yetersiz uyarısı çıkar. | — |
| SEP-17 | Sınır | Çok sayıda farklı ürün sepete eklenir | 20+ ürün **[DOĞRULANACAK]** | Sepet tüm ürünleri doğru toplamla gösterir. Bir sınır varsa kullanıcıya bildirilir. | — |

## 4. Uçtan Uca (E2E)

| ID | Tür | Senaryo / Adımlar | Beklenen Sonuç | Gözlenen Davranış |
|---|---|---|---|---|
| E2E-01 | Pozitif | Ana sayfa → `laptop` ara → ilk ürüne tıkla → ad ve fiyatı not et → Sepete Ekle → sepete git | Sepetteki ürün adı, fiyatı ve adedi (1) detay sayfasında not edilen değerlerle birebir aynıdır | — |
| E2E-02 | Negatif | Ara → zorunlu varyantı olan ürünü aç → varyant seçmeden ekle → varyant seç → ekle | İlk denemede uyarı çıkar ve ürün eklenmez. İkinci denemede doğru varyant sepete eklenir. | — |

---

## Kodlamaya geçmeden önce dikkat edilecekler
- **Bot koruması (gözlendi, 26.11.2026):** n11, headless Chromium'u Cloudflare "Attention Required" sayfasıyla engelliyor. Görünür (headed) tarayıcıda site normal açılıyor. Bu yüzden testler `headless: false` ayarıyla koşuyor. CI gibi ekransız bir ortam için ek bir çözüm gerekiyor.
- **Çerez bildirimi (gözlendi, 26.11.2026):** "Tümünü Kabul Et" butonuna basılınca sayfa yeniden yükleniyor. Testler, bir sonraki adıma geçmeden önce bu yüklemenin bitmesini beklemeli.
- **Test verisi:** Varyantlı, tükenmiş ve çok satıcılı ürünler canlı sitede sürekli değişir. Bu ürünler sabit kodlanmamalı, test sırasında dinamik olarak bulunmalı.
- **SEP-08:** Bu senaryo bir test hesabı gerektirir.
- **Riskli senaryolar:** ARM-10 ve ARM-11 canlı bir sitede çalıştırılmamalı, yalnızca zararsız doğrulama amacıyla ve yetki varsa denenmeli.
