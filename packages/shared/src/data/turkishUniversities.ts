// Türkiye Üniversiteleri (.edu.tr) Kataloğu, Fakülteler, Bölümler ve Katı E-posta Doğrulama

export interface TurkishUniversity {
  domain: string;
  name: string;
  shortName: string;
  city: string;
  type: 'devlet' | 'vakif';
  lat: number;
  lng: number;
  aliases?: string[];
}

export const TURKISH_UNIVERSITIES: readonly TurkishUniversity[] = [
  // İstanbul - Devlet
  { domain: 'itu.edu.tr', name: 'İstanbul Teknik Üniversitesi', shortName: 'İTÜ', city: 'İstanbul', type: 'devlet', lat: 41.1055, lng: 29.0252 },
  { domain: 'boun.edu.tr', name: 'Boğaziçi Üniversitesi', shortName: 'BOÜN', city: 'İstanbul', type: 'devlet', lat: 41.0836, lng: 29.0506, aliases: ['bogazici.edu.tr'] },
  { domain: 'yildiz.edu.tr', name: 'Yıldız Teknik Üniversitesi', shortName: 'YTÜ', city: 'İstanbul', type: 'devlet', lat: 41.0256, lng: 28.8894 },
  { domain: 'istanbul.edu.tr', name: 'İstanbul Üniversitesi', shortName: 'İÜ', city: 'İstanbul', type: 'devlet', lat: 41.0119, lng: 28.9642, aliases: ['iu.edu.tr'] },
  { domain: 'iuc.edu.tr', name: 'İstanbul Üniversitesi-Cerrahpaşa', shortName: 'İÜC', city: 'İstanbul', type: 'devlet', lat: 40.9912, lng: 28.7219 },
  { domain: 'marmara.edu.tr', name: 'Marmara Üniversitesi', shortName: 'MÜ', city: 'İstanbul', type: 'devlet', lat: 40.9866, lng: 29.0544, aliases: ['marun.edu.tr'] },
  { domain: 'msgsu.edu.tr', name: 'Mimar Sinan Güzel Sanatlar Üniversitesi', shortName: 'MSGSÜ', city: 'İstanbul', type: 'devlet', lat: 41.0301, lng: 28.9885 },
  { domain: 'gsu.edu.tr', name: 'Galatasaray Üniversitesi', shortName: 'GSÜ', city: 'İstanbul', type: 'devlet', lat: 41.0458, lng: 29.0205 },
  { domain: 'medeniyet.edu.tr', name: 'İstanbul Medeniyet Üniversitesi', shortName: 'İMÜ', city: 'İstanbul', type: 'devlet', lat: 40.9963, lng: 29.0764 },
  { domain: 'tau.edu.tr', name: 'Türk-Alman Üniversitesi', shortName: 'TAÜ', city: 'İstanbul', type: 'devlet', lat: 41.1095, lng: 29.1041 },
  { domain: 'sbu.edu.tr', name: 'Sağlık Bilimleri Üniversitesi', shortName: 'SBÜ', city: 'İstanbul', type: 'devlet', lat: 41.0044, lng: 29.0211 },
  { domain: 'msu.edu.tr', name: 'Milli Savunma Üniversitesi', shortName: 'MSÜ', city: 'İstanbul', type: 'devlet', lat: 41.0875, lng: 29.0133 },
  // İstanbul - Vakıf
  { domain: 'ku.edu.tr', name: 'Koç Üniversitesi', shortName: 'KÜ', city: 'İstanbul', type: 'vakif', lat: 41.2055, lng: 29.0725 },
  { domain: 'sabanciuniv.edu', name: 'Sabancı Üniversitesi', shortName: 'SÜ', city: 'İstanbul', type: 'vakif', lat: 40.8926, lng: 29.3788 },
  { domain: 'ozyegin.edu.tr', name: 'Özyeğin Üniversitesi', shortName: 'ÖzÜ', city: 'İstanbul', type: 'vakif', lat: 41.0315, lng: 29.2584, aliases: ['ozu.edu.tr'] },
  { domain: 'bau.edu.tr', name: 'Bahçeşehir Üniversitesi', shortName: 'BAU', city: 'İstanbul', type: 'vakif', lat: 41.0422, lng: 29.0091, aliases: ['bahcesehir.edu.tr'] },
  { domain: 'bilgi.edu.tr', name: 'İstanbul Bilgi Üniversitesi', shortName: 'Bilgi', city: 'İstanbul', type: 'vakif', lat: 41.0665, lng: 28.9465 },
  { domain: 'yeditepe.edu.tr', name: 'Yeditepe Üniversitesi', shortName: 'Yeditepe', city: 'İstanbul', type: 'vakif', lat: 40.9718, lng: 29.1528 },
  { domain: 'khas.edu.tr', name: 'Kadir Has Üniversitesi', shortName: 'KHAS', city: 'İstanbul', type: 'vakif', lat: 41.0246, lng: 28.9589, aliases: ['kadir.has.edu.tr'] },
  { domain: 'medipol.edu.tr', name: 'İstanbul Medipol Üniversitesi', shortName: 'Medipol', city: 'İstanbul', type: 'vakif', lat: 41.0897, lng: 29.0897 },
  { domain: 'acibadem.edu.tr', name: 'Acıbadem Mehmet Ali Aydınlar Üniversitesi', shortName: 'ACU', city: 'İstanbul', type: 'vakif', lat: 40.9854, lng: 29.1128 },
  { domain: 'mef.edu.tr', name: 'MEF Üniversitesi', shortName: 'MEF', city: 'İstanbul', type: 'vakif', lat: 41.1066, lng: 29.0099 },
  { domain: 'uskudar.edu.tr', name: 'Üsküdar Üniversitesi', shortName: 'ÜÜ', city: 'İstanbul', type: 'vakif', lat: 41.0229, lng: 29.0402 },
  { domain: 'maltepe.edu.tr', name: 'Maltepe Üniversitesi', shortName: 'Maltepe', city: 'İstanbul', type: 'vakif', lat: 40.9557, lng: 29.1887 },
  { domain: 'iku.edu.tr', name: 'İstanbul Kültür Üniversitesi', shortName: 'İKÜ', city: 'İstanbul', type: 'vakif', lat: 40.9911, lng: 28.8321, aliases: ['kultur.edu.tr'] },
  { domain: 'aydin.edu.tr', name: 'İstanbul Aydın Üniversitesi', shortName: 'İAÜ', city: 'İstanbul', type: 'vakif', lat: 40.9906, lng: 28.7982 },
  { domain: 'gelisim.edu.tr', name: 'İstanbul Gelişim Üniversitesi', shortName: 'İGÜ', city: 'İstanbul', type: 'vakif', lat: 41.0002, lng: 28.6989 },
  { domain: 'beykent.edu.tr', name: 'İstanbul Beykent Üniversitesi', shortName: 'Beykent', city: 'İstanbul', type: 'vakif', lat: 41.1092, lng: 29.0079 },
  { domain: 'dogus.edu.tr', name: 'Doğuş Üniversitesi', shortName: 'DÜ', city: 'İstanbul', type: 'vakif', lat: 41.0014, lng: 29.1704 },
  { domain: 'altinbas.edu.tr', name: 'Altınbaş Üniversitesi', shortName: 'Altınbaş', city: 'İstanbul', type: 'vakif', lat: 41.0574, lng: 28.8208 },
  { domain: 'isikun.edu.tr', name: 'Işık Üniversitesi', shortName: 'Işık', city: 'İstanbul', type: 'vakif', lat: 41.1681, lng: 29.5646 },
  { domain: 'halic.edu.tr', name: 'Haliç Üniversitesi', shortName: 'Haliç', city: 'İstanbul', type: 'vakif', lat: 41.0878, lng: 28.9475 },
  { domain: 'ticaret.edu.tr', name: 'İstanbul Ticaret Üniversitesi', shortName: 'İTÜC', city: 'İstanbul', type: 'vakif', lat: 41.0493, lng: 28.9488 },
  { domain: 'okan.edu.tr', name: 'İstanbul Okan Üniversitesi', shortName: 'Okan', city: 'İstanbul', type: 'vakif', lat: 40.9535, lng: 29.3879 },
  { domain: 'arel.edu.tr', name: 'İstanbul Arel Üniversitesi', shortName: 'Arel', city: 'İstanbul', type: 'vakif', lat: 41.0232, lng: 28.5675 },
  { domain: 'nisantasi.edu.tr', name: 'İstanbul Nişantaşı Üniversitesi', shortName: 'Nişantaşı', city: 'İstanbul', type: 'vakif', lat: 41.1088, lng: 29.0029 },
  { domain: 'topkapi.edu.tr', name: 'İstanbul Topkapı Üniversitesi', shortName: 'Topkapı', city: 'İstanbul', type: 'vakif', lat: 41.0185, lng: 28.9261 },
  { domain: 'atlas.edu.tr', name: 'İstanbul Atlas Üniversitesi', shortName: 'Atlas', city: 'İstanbul', type: 'vakif', lat: 41.0972, lng: 28.9838 },
  { domain: 'bezmialem.edu.tr', name: 'Bezmialem Vakıf Üniversitesi', shortName: 'BVÜ', city: 'İstanbul', type: 'vakif', lat: 41.0159, lng: 28.9357 },
  { domain: 'biruni.edu.tr', name: 'Biruni Üniversitesi', shortName: 'Biruni', city: 'İstanbul', type: 'vakif', lat: 41.0168, lng: 28.9182 },
  { domain: 'fsm.edu.tr', name: 'Fatih Sultan Mehmet Vakıf Üniversitesi', shortName: 'FSMVÜ', city: 'İstanbul', type: 'vakif', lat: 41.0241, lng: 28.9465 },
  { domain: 'izu.edu.tr', name: 'İstanbul Sabahattin Zaim Üniversitesi', shortName: 'İZÜ', city: 'İstanbul', type: 'vakif', lat: 41.0315, lng: 28.7867 },
  { domain: 'ihu.edu.tr', name: 'İbn Haldun Üniversitesi', shortName: 'İHÜ', city: 'İstanbul', type: 'vakif', lat: 41.1095, lng: 28.7834 },
  { domain: 'istinye.edu.tr', name: 'İstinye Üniversitesi', shortName: 'İSÜ', city: 'İstanbul', type: 'vakif', lat: 41.0258, lng: 28.9114 },
  { domain: 'fbu.edu.tr', name: 'Fenerbahçe Üniversitesi', shortName: 'FBÜ', city: 'İstanbul', type: 'vakif', lat: 40.9927, lng: 29.1146 },
  { domain: 'galata.edu.tr', name: 'İstanbul Galata Üniversitesi', shortName: 'Galata', city: 'İstanbul', type: 'vakif', lat: 41.0257, lng: 28.9742 },
  { domain: 'esenyurt.edu.tr', name: 'İstanbul Esenyurt Üniversitesi', shortName: 'İESÜ', city: 'İstanbul', type: 'vakif', lat: 41.0319, lng: 28.6801 },
  { domain: 'rumeli.edu.tr', name: 'İstanbul Rumeli Üniversitesi', shortName: 'İRÜ', city: 'İstanbul', type: 'vakif', lat: 41.0761, lng: 28.2484 },
  { domain: 'kent.edu.tr', name: 'İstanbul Kent Üniversitesi', shortName: 'Kent', city: 'İstanbul', type: 'vakif', lat: 41.0339, lng: 28.9834 },
  { domain: 'pirireis.edu.tr', name: 'Pîrî Reis Üniversitesi', shortName: 'PRÜ', city: 'İstanbul', type: 'vakif', lat: 40.8124, lng: 29.2913 },
  { domain: 'demiroglu.edu.tr', name: 'Demiroğlu Bilim Üniversitesi', shortName: 'DBÜ', city: 'İstanbul', type: 'vakif', lat: 41.0695, lng: 29.0056 },
  { domain: 'yeniyuzyil.edu.tr', name: 'İstanbul Yeni Yüzyıl Üniversitesi', shortName: 'İYYÜ', city: 'İstanbul', type: 'vakif', lat: 41.0199, lng: 28.9154 },
  { domain: 'beykoz.edu.tr', name: 'Beykoz Üniversitesi', shortName: 'Beykoz', city: 'İstanbul', type: 'vakif', lat: 41.0919, lng: 29.0928 },
  { domain: 'gedik.edu.tr', name: 'İstanbul Gedik Üniversitesi', shortName: 'Gedik', city: 'İstanbul', type: 'vakif', lat: 40.8878, lng: 29.2241 },
  { domain: 'istun.edu.tr', name: 'İstanbul Sağlık ve Teknoloji Üniversitesi', shortName: 'İSTÜN', city: 'İstanbul', type: 'vakif', lat: 41.0531, lng: 28.9499 },

  // Ankara - Devlet & Vakıf
  { domain: 'metu.edu.tr', name: 'Orta Doğu Teknik Üniversitesi', shortName: 'ODTÜ', city: 'Ankara', type: 'devlet', lat: 39.8914, lng: 32.7848, aliases: ['odtu.edu.tr'] },
  { domain: 'hacettepe.edu.tr', name: 'Hacettepe Üniversitesi', shortName: 'HÜ', city: 'Ankara', type: 'devlet', lat: 39.8655, lng: 32.7347 },
  { domain: 'ankara.edu.tr', name: 'Ankara Üniversitesi', shortName: 'AÜ', city: 'Ankara', type: 'devlet', lat: 39.9355, lng: 32.8339 },
  { domain: 'gazi.edu.tr', name: 'Gazi Üniversitesi', shortName: 'GÜ', city: 'Ankara', type: 'devlet', lat: 39.9396, lng: 32.8226 },
  { domain: 'aybu.edu.tr', name: 'Ankara Yıldırım Beyazıt Üniversitesi', shortName: 'AYBÜ', city: 'Ankara', type: 'devlet', lat: 40.0989, lng: 32.9719 },
  { domain: 'asbu.edu.tr', name: 'Ankara Sosyal Bilimler Üniversitesi', shortName: 'ASBÜ', city: 'Ankara', type: 'devlet', lat: 39.9412, lng: 32.8543 },
  { domain: 'hbv.edu.tr', name: 'Ankara Hacı Bayram Veli Üniversitesi', shortName: 'AHBVÜ', city: 'Ankara', type: 'devlet', lat: 39.9277, lng: 32.8205 },
  { domain: 'mgu.edu.tr', name: 'Ankara Müzik ve Güzel Sanatlar Üniversitesi', shortName: 'MGÜ', city: 'Ankara', type: 'devlet', lat: 39.8599, lng: 32.8456 },
  { domain: 'bilkent.edu.tr', name: 'İhsan Doğramacı Bilkent Üniversitesi', shortName: 'Bilkent', city: 'Ankara', type: 'vakif', lat: 39.8683, lng: 32.7489 },
  { domain: 'etu.edu.tr', name: 'TOBB Ekonomi ve Teknoloji Üniversitesi', shortName: 'TOBB ETÜ', city: 'Ankara', type: 'vakif', lat: 39.9219, lng: 32.7995 },
  { domain: 'baskent.edu.tr', name: 'Başkent Üniversitesi', shortName: 'Başkent', city: 'Ankara', type: 'vakif', lat: 39.8878, lng: 32.6525 },
  { domain: 'cankaya.edu.tr', name: 'Çankaya Üniversitesi', shortName: 'Çankaya', city: 'Ankara', type: 'vakif', lat: 39.8191, lng: 32.5631 },
  { domain: 'atilim.edu.tr', name: 'Atılım Üniversitesi', shortName: 'Atılım', city: 'Ankara', type: 'vakif', lat: 39.8147, lng: 32.7235 },
  { domain: 'tedu.edu.tr', name: 'TED Üniversitesi', shortName: 'TEDÜ', city: 'Ankara', type: 'vakif', lat: 39.9234, lng: 32.8615 },
  { domain: 'ufuk.edu.tr', name: 'Ufuk Üniversitesi', shortName: 'Ufuk', city: 'Ankara', type: 'vakif', lat: 39.8188, lng: 32.7358 },
  { domain: 'thk.edu.tr', name: 'Türk Hava Kurumu Üniversitesi', shortName: 'THKÜ', city: 'Ankara', type: 'vakif', lat: 39.9476, lng: 32.6872 },
  { domain: 'ostimteknik.edu.tr', name: 'OSTİM Teknik Üniversitesi', shortName: 'OSTİM', city: 'Ankara', type: 'vakif', lat: 39.9693, lng: 32.7445 },
  { domain: 'lokmanhekim.edu.tr', name: 'Lokman Hekim Üniversitesi', shortName: 'LHÜ', city: 'Ankara', type: 'vakif', lat: 39.9087, lng: 32.8012 },
  { domain: 'ankarabilim.edu.tr', name: 'Ankara Bilim Üniversitesi', shortName: 'ABÜ', city: 'Ankara', type: 'vakif', lat: 39.9482, lng: 32.8091 },
  { domain: 'ankaramedipol.edu.tr', name: 'Ankara Medipol Üniversitesi', shortName: 'AMÜ', city: 'Ankara', type: 'vakif', lat: 39.9369, lng: 32.8458 },
  { domain: 'yuksekihtisas.edu.tr', name: 'Yüksek İhtisas Üniversitesi', shortName: 'YİÜ', city: 'Ankara', type: 'vakif', lat: 39.9052, lng: 32.8114 },

  // İzmir
  { domain: 'ege.edu.tr', name: 'Ege Üniversitesi', shortName: 'EÜ', city: 'İzmir', type: 'devlet', lat: 38.4593, lng: 27.2289 },
  { domain: 'deu.edu.tr', name: 'Dokuz Eylül Üniversitesi', shortName: 'DEÜ', city: 'İzmir', type: 'devlet', lat: 38.3711, lng: 27.2022 },
  { domain: 'iyte.edu.tr', name: 'İzmir Yüksek Teknoloji Enstitüsü', shortName: 'İYTE', city: 'İzmir', type: 'devlet', lat: 38.3193, lng: 26.6391 },
  { domain: 'ikcu.edu.tr', name: 'İzmir Kâtip Çelebi Üniversitesi', shortName: 'İKÇÜ', city: 'İzmir', type: 'devlet', lat: 38.5131, lng: 27.0315 },
  { domain: 'bakircay.edu.tr', name: 'İzmir Bakırçay Üniversitesi', shortName: 'Bakırçay', city: 'İzmir', type: 'devlet', lat: 38.5812, lng: 26.9634 },
  { domain: 'idu.edu.tr', name: 'İzmir Demokrasi Üniversitesi', shortName: 'İDÜ', city: 'İzmir', type: 'devlet', lat: 38.3976, lng: 27.0748 },
  { domain: 'ieu.edu.tr', name: 'İzmir Ekonomi Üniversitesi', shortName: 'İEÜ', city: 'İzmir', type: 'vakif', lat: 38.3886, lng: 27.0448 },
  { domain: 'yasar.edu.tr', name: 'Yaşar Üniversitesi', shortName: 'Yaşar', city: 'İzmir', type: 'vakif', lat: 38.4557, lng: 27.2021 },
  { domain: 'tinaztepe.edu.tr', name: 'İzmir Tınaztepe Üniversitesi', shortName: 'İZTÜ', city: 'İzmir', type: 'vakif', lat: 38.3821, lng: 27.1819 },

  // Marmara & Batı
  { domain: 'uludag.edu.tr', name: 'Bursa Uludağ Üniversitesi', shortName: 'BUÜ', city: 'Bursa', type: 'devlet', lat: 40.2266, lng: 28.8722 },
  { domain: 'btu.edu.tr', name: 'Bursa Teknik Üniversitesi', shortName: 'BTÜ', city: 'Bursa', type: 'devlet', lat: 40.1869, lng: 29.1286 },
  { domain: 'gtu.edu.tr', name: 'Gebze Teknik Üniversitesi', shortName: 'GTÜ', city: 'Kocaeli', type: 'devlet', lat: 40.8087, lng: 29.3574 },
  { domain: 'kocaeli.edu.tr', name: 'Kocaeli Üniversitesi', shortName: 'KOÜ', city: 'Kocaeli', type: 'devlet', lat: 40.8222, lng: 29.9219 },
  { domain: 'kocaelisaglik.edu.tr', name: 'Kocaeli Sağlık ve Teknoloji Üniversitesi', shortName: 'KOSTÜ', city: 'Kocaeli', type: 'vakif', lat: 40.7134, lng: 29.9261 },
  { domain: 'sakarya.edu.tr', name: 'Sakarya Üniversitesi', shortName: 'SAÜ', city: 'Sakarya', type: 'devlet', lat: 40.7422, lng: 30.3327 },
  { domain: 'subu.edu.tr', name: 'Sakarya Uygulamalı Bilimler Üniversitesi', shortName: 'SUBÜ', city: 'Sakarya', type: 'devlet', lat: 40.7418, lng: 30.3301 },
  { domain: 'trakya.edu.tr', name: 'Trakya Üniversitesi', shortName: 'TÜ', city: 'Edirne', type: 'devlet', lat: 41.6444, lng: 26.6152 },
  { domain: 'nku.edu.tr', name: 'Tekirdağ Namık Kemal Üniversitesi', shortName: 'NKÜ', city: 'Tekirdağ', type: 'devlet', lat: 40.9922, lng: 27.5836 },
  { domain: 'klu.edu.tr', name: 'Kırklareli Üniversitesi', shortName: 'KLÜ', city: 'Kırklareli', type: 'devlet', lat: 41.7945, lng: 27.1674 },
  { domain: 'comu.edu.tr', name: 'Çanakkale Onsekiz Mart Üniversitesi', shortName: 'ÇOMÜ', city: 'Çanakkale', type: 'devlet', lat: 40.1112, lng: 26.4184 },
  { domain: 'balikesir.edu.tr', name: 'Balıkesir Üniversitesi', shortName: 'BAÜN', city: 'Balıkesir', type: 'devlet', lat: 39.5369, lng: 28.0061 },
  { domain: 'bandirma.edu.tr', name: 'Bandırma Onyedi Eylül Üniversitesi', shortName: 'BANÜ', city: 'Balıkesir', type: 'devlet', lat: 40.3347, lng: 27.9378 },
  { domain: 'yalova.edu.tr', name: 'Yalova Üniversitesi', shortName: 'YÜ', city: 'Yalova', type: 'devlet', lat: 40.6512, lng: 29.2185 },
  { domain: 'bilecik.edu.tr', name: 'Bilecik Şeyh Edebali Üniversitesi', shortName: 'BŞEÜ', city: 'Bilecik', type: 'devlet', lat: 40.1931, lng: 29.9698 },

  // Ege & Akdeniz
  { domain: 'anadolu.edu.tr', name: 'Anadolu Üniversitesi', shortName: 'AÜ', city: 'Eskişehir', type: 'devlet', lat: 39.7916, lng: 30.5015 },
  { domain: 'ogu.edu.tr', name: 'Eskişehir Osmangazi Üniversitesi', shortName: 'ESOGÜ', city: 'Eskişehir', type: 'devlet', lat: 39.7505, lng: 30.4836 },
  { domain: 'eskisehir.edu.tr', name: 'Eskişehir Teknik Üniversitesi', shortName: 'ESTÜ', city: 'Eskişehir', type: 'devlet', lat: 39.8141, lng: 30.5316 },
  { domain: 'pau.edu.tr', name: 'Pamukkale Üniversitesi', shortName: 'PAÜ', city: 'Denizli', type: 'devlet', lat: 37.7408, lng: 29.1011 },
  { domain: 'mu.edu.tr', name: 'Muğla Sıtkı Koçman Üniversitesi', shortName: 'MSKÜ', city: 'Muğla', type: 'devlet', lat: 37.1683, lng: 28.3746 },
  { domain: 'adu.edu.tr', name: 'Aydın Adnan Menderes Üniversitesi', shortName: 'ADÜ', city: 'Aydın', type: 'devlet', lat: 37.8562, lng: 27.8559 },
  { domain: 'mcbu.edu.tr', name: 'Manisa Celal Bayar Üniversitesi', shortName: 'MCBÜ', city: 'Manisa', type: 'devlet', lat: 38.6742, lng: 27.3089, aliases: ['cbu.edu.tr'] },
  { domain: 'usak.edu.tr', name: 'Uşak Üniversitesi', shortName: 'UÜ', city: 'Uşak', type: 'devlet', lat: 38.6744, lng: 29.3338 },
  { domain: 'dpu.edu.tr', name: 'Kütahya Dumlupınar Üniversitesi', shortName: 'DPÜ', city: 'Kütahya', type: 'devlet', lat: 39.4801, lng: 29.8988 },
  { domain: 'ksbu.edu.tr', name: 'Kütahya Sağlık Bilimleri Üniversitesi', shortName: 'KSBÜ', city: 'Kütahya', type: 'devlet', lat: 39.4241, lng: 29.9742 },
  { domain: 'aku.edu.tr', name: 'Afyon Kocatepe Üniversitesi', shortName: 'AKÜ', city: 'Afyonkarahisar', type: 'devlet', lat: 38.8146, lng: 30.5338 },
  { domain: 'afsu.edu.tr', name: 'Afyonkarahisar Sağlık Bilimleri Üniversitesi', shortName: 'AFSÜ', city: 'Afyonkarahisar', type: 'devlet', lat: 38.7785, lng: 30.5171 },
  { domain: 'akdeniz.edu.tr', name: 'Akdeniz Üniversitesi', shortName: 'AÜ', city: 'Antalya', type: 'devlet', lat: 36.8979, lng: 30.6481 },
  { domain: 'antalya.edu.tr', name: 'Antalya Bilim Üniversitesi', shortName: 'ABÜ', city: 'Antalya', type: 'vakif', lat: 37.0558, lng: 30.6197 },
  { domain: 'alanya.edu.tr', name: 'Alanya Alaaddin Keykubat Üniversitesi', shortName: 'ALKÜ', city: 'Antalya', type: 'devlet', lat: 36.5262, lng: 32.0928 },
  { domain: 'alanyahep.edu.tr', name: 'Alanya Üniversitesi', shortName: 'AU', city: 'Antalya', type: 'vakif', lat: 36.5446, lng: 32.0439 },
  { domain: 'belek.edu.tr', name: 'Antalya Belek Üniversitesi', shortName: 'Belek', city: 'Antalya', type: 'vakif', lat: 36.8988, lng: 31.0539 },
  { domain: 'sdu.edu.tr', name: 'Süleyman Demirel Üniversitesi', shortName: 'SDÜ', city: 'Isparta', type: 'devlet', lat: 37.8295, lng: 30.5267 },
  { domain: 'isparta.edu.tr', name: 'Isparta Uygulamalı Bilimler Üniversitesi', shortName: 'ISUBÜ', city: 'Isparta', type: 'devlet', lat: 37.8321, lng: 30.5318 },
  { domain: 'mehmetakif.edu.tr', name: 'Burdur Mehmet Akif Ersoy Üniversitesi', shortName: 'MAKÜ', city: 'Burdur', type: 'devlet', lat: 37.6844, lng: 30.3358 },
  { domain: 'cu.edu.tr', name: 'Çukurova Üniversitesi', shortName: 'ÇÜ', city: 'Adana', type: 'devlet', lat: 37.0592, lng: 35.3556 },
  { domain: 'atu.edu.tr', name: 'Adana Alparslan Türkeş Bilim ve Teknoloji Üniversitesi', shortName: 'ATÜ', city: 'Adana', type: 'devlet', lat: 37.0398, lng: 35.3987 },
  { domain: 'mersin.edu.tr', name: 'Mersin Üniversitesi', shortName: 'MEÜ', city: 'Mersin', type: 'devlet', lat: 36.7868, lng: 34.5245 },
  { domain: 'tarsus.edu.tr', name: 'Tarsus Üniversitesi', shortName: 'TAÜ', city: 'Mersin', type: 'devlet', lat: 36.9324, lng: 34.9182 },
  { domain: 'toros.edu.tr', name: 'Toros Üniversitesi', shortName: 'Toros', city: 'Mersin', type: 'vakif', lat: 36.7745, lng: 34.5692 },
  { domain: 'cag.edu.tr', name: 'Çağ Üniversitesi', shortName: 'Çağ', city: 'Mersin', type: 'vakif', lat: 36.9746, lng: 35.0691 },
  { domain: 'mku.edu.tr', name: 'Hatay Mustafa Kemal Üniversitesi', shortName: 'HMKÜ', city: 'Hatay', type: 'devlet', lat: 36.3292, lng: 36.1972 },
  { domain: 'iste.edu.tr', name: 'İskenderun Teknik Üniversitesi', shortName: 'İSTE', city: 'Hatay', type: 'devlet', lat: 36.5778, lng: 36.1558 },
  { domain: 'osmaniye.edu.tr', name: 'Osmaniye Korkut Ata Üniversitesi', shortName: 'OKÜ', city: 'Osmaniye', type: 'devlet', lat: 37.0439, lng: 36.2219 },
  { domain: 'ksu.edu.tr', name: 'Kahramanmaraş Sütçü İmam Üniversitesi', shortName: 'KSÜ', city: 'Kahramanmaraş', type: 'devlet', lat: 37.5881, lng: 36.8195 },
  { domain: 'istiklal.edu.tr', name: 'Kahramanmaraş İstiklal Üniversitesi', shortName: 'KİÜ', city: 'Kahramanmaraş', type: 'devlet', lat: 37.5621, lng: 36.9421 },

  // İç Anadolu
  { domain: 'selcuk.edu.tr', name: 'Selçuk Üniversitesi', shortName: 'SÜ', city: 'Konya', type: 'devlet', lat: 38.0255, lng: 32.5105 },
  { domain: 'erbakan.edu.tr', name: 'Necmettin Erbakan Üniversitesi', shortName: 'NEÜ', city: 'Konya', type: 'devlet', lat: 37.8682, lng: 32.4264 },
  { domain: 'ktun.edu.tr', name: 'Konya Teknik Üniversitesi', shortName: 'KTÜN', city: 'Konya', type: 'devlet', lat: 38.0279, lng: 32.5102 },
  { domain: 'karatay.edu.tr', name: 'KTO Karatay Üniversitesi', shortName: 'Karatay', city: 'Konya', type: 'vakif', lat: 37.8712, lng: 32.5484 },
  { domain: 'gidatarim.edu.tr', name: 'Konya Gıda ve Tarım Üniversitesi', shortName: 'KGTÜ', city: 'Konya', type: 'vakif', lat: 37.8695, lng: 32.4667 },
  { domain: 'erciyes.edu.tr', name: 'Erciyes Üniversitesi', shortName: 'ERÜ', city: 'Kayseri', type: 'devlet', lat: 38.7077, lng: 35.5245 },
  { domain: 'agu.edu.tr', name: 'Abdullah Gül Üniversitesi', shortName: 'AGÜ', city: 'Kayseri', type: 'devlet', lat: 38.7372, lng: 35.4737 },
  { domain: 'kayseri.edu.tr', name: 'Kayseri Üniversitesi', shortName: 'KAYÜ', city: 'Kayseri', type: 'devlet', lat: 38.7029, lng: 35.5376 },
  { domain: 'nny.edu.tr', name: 'Nuh Naci Yazgan Üniversitesi', shortName: 'NNYÜ', city: 'Kayseri', type: 'vakif', lat: 38.7885, lng: 35.4301 },
  { domain: 'cumhuriyet.edu.tr', name: 'Sivas Cumhuriyet Üniversitesi', shortName: 'SCÜ', city: 'Sivas', type: 'devlet', lat: 39.7082, lng: 37.0265 },
  { domain: 'sivas.edu.tr', name: 'Sivas Bilim ve Teknoloji Üniversitesi', shortName: 'SBTÜ', city: 'Sivas', type: 'devlet', lat: 39.7389, lng: 37.0014 },
  { domain: 'kku.edu.tr', name: 'Kırıkkale Üniversitesi', shortName: 'KKÜ', city: 'Kırıkkale', type: 'devlet', lat: 39.8732, lng: 33.4494 },
  { domain: 'aksaray.edu.tr', name: 'Aksaray Üniversitesi', shortName: 'ASÜ', city: 'Aksaray', type: 'devlet', lat: 38.3324, lng: 33.9879 },
  { domain: 'ohu.edu.tr', name: 'Niğde Ömer Halisdemir Üniversitesi', shortName: 'NÖHÜ', city: 'Niğde', type: 'devlet', lat: 37.9438, lng: 34.6248 },
  { domain: 'nevsehir.edu.tr', name: 'Nevşehir Hacı Bektaş Veli Üniversitesi', shortName: 'NEVÜ', city: 'Nevşehir', type: 'devlet', lat: 38.6752, lng: 34.7458 },
  { domain: 'kapadokya.edu.tr', name: 'Kapadokya Üniversitesi', shortName: 'KÜN', city: 'Nevşehir', type: 'vakif', lat: 38.6001, lng: 34.9165 },
  { domain: 'ahievran.edu.tr', name: 'Kırşehir Ahi Evran Üniversitesi', shortName: 'KAEÜ', city: 'Kırşehir', type: 'devlet', lat: 39.1444, lng: 34.1205 },
  { domain: 'bozok.edu.tr', name: 'Yozgat Bozok Üniversitesi', shortName: 'YOBÜ', city: 'Yozgat', type: 'devlet', lat: 39.7766, lng: 34.8012 },
  { domain: 'kmu.edu.tr', name: 'Karamanoğlu Mehmetbey Üniversitesi', shortName: 'KMÜ', city: 'Karaman', type: 'devlet', lat: 37.1778, lng: 33.2556 },
  { domain: 'karatekin.edu.tr', name: 'Çankırı Karatekin Üniversitesi', shortName: 'ÇAKÜ', city: 'Çankırı', type: 'devlet', lat: 40.6197, lng: 33.6272 },

  // Karadeniz
  { domain: 'ktu.edu.tr', name: 'Karadeniz Teknik Üniversitesi', shortName: 'KTÜ', city: 'Trabzon', type: 'devlet', lat: 40.9964, lng: 39.7722 },
  { domain: 'trabzon.edu.tr', name: 'Trabzon Üniversitesi', shortName: 'TRÜ', city: 'Trabzon', type: 'devlet', lat: 41.0221, lng: 39.6194 },
  { domain: 'avrasya.edu.tr', name: 'Avrasya Üniversitesi', shortName: 'Avrasya', city: 'Trabzon', type: 'vakif', lat: 40.9888, lng: 39.8112 },
  { domain: 'omu.edu.tr', name: 'Ondokuz Mayıs Üniversitesi', shortName: 'OMÜ', city: 'Samsun', type: 'devlet', lat: 41.3672, lng: 36.1856 },
  { domain: 'samsun.edu.tr', name: 'Samsun Üniversitesi', shortName: 'SAMÜ', city: 'Samsun', type: 'devlet', lat: 41.2961, lng: 36.3322 },
  { domain: 'ibu.edu.tr', name: 'Bolu Abant İzzet Baysal Üniversitesi', shortName: 'BAİBÜ', city: 'Bolu', type: 'devlet', lat: 40.7133, lng: 31.5228 },
  { domain: 'duzce.edu.tr', name: 'Düzce Üniversitesi', shortName: 'DÜ', city: 'Düzce', type: 'devlet', lat: 40.9035, lng: 31.1812 },
  { domain: 'beun.edu.tr', name: 'Zonguldak Bülent Ecevit Üniversitesi', shortName: 'BEUN', city: 'Zonguldak', type: 'devlet', lat: 41.4519, lng: 31.7615 },
  { domain: 'karabuk.edu.tr', name: 'Karabük Üniversitesi', shortName: 'KBÜ', city: 'Karabük', type: 'devlet', lat: 41.2116, lng: 32.6562 },
  { domain: 'bartin.edu.tr', name: 'Bartın Üniversitesi', shortName: 'BARÜ', city: 'Bartın', type: 'devlet', lat: 41.5819, lng: 32.3338 },
  { domain: 'kastamonu.edu.tr', name: 'Kastamonu Üniversitesi', shortName: 'KÜ', city: 'Kastamonu', type: 'devlet', lat: 41.4301, lng: 33.7679 },
  { domain: 'sinop.edu.tr', name: 'Sinop Üniversitesi', shortName: 'SNÜ', city: 'Sinop', type: 'devlet', lat: 42.0256, lng: 35.1462 },
  { domain: 'hitit.edu.tr', name: 'Hitit Üniversitesi', shortName: 'HİTÜ', city: 'Çorum', type: 'devlet', lat: 40.5762, lng: 34.9718 },
  { domain: 'amasya.edu.tr', name: 'Amasya Üniversitesi', shortName: 'AÜ', city: 'Amasya', type: 'devlet', lat: 40.6602, lng: 35.8471 },
  { domain: 'gop.edu.tr', name: 'Tokat Gaziosmanpaşa Üniversitesi', shortName: 'TOGÜ', city: 'Tokat', type: 'devlet', lat: 40.3292, lng: 36.4795 },
  { domain: 'odu.edu.tr', name: 'Ordu Üniversitesi', shortName: 'ODÜ', city: 'Ordu', type: 'devlet', lat: 40.9756, lng: 37.9719 },
  { domain: 'giresun.edu.tr', name: 'Giresun Üniversitesi', shortName: 'GRÜ', city: 'Giresun', type: 'devlet', lat: 40.9162, lng: 38.3239 },
  { domain: 'gumushane.edu.tr', name: 'Gümüşhane Üniversitesi', shortName: 'GÜ', city: 'Gümüşhane', type: 'devlet', lat: 40.4385, lng: 39.5122 },
  { domain: 'bayburt.edu.tr', name: 'Bayburt Üniversitesi', shortName: 'BÜ', city: 'Bayburt', type: 'devlet', lat: 40.2546, lng: 40.2289 },
  { domain: 'erdogan.edu.tr', name: 'Recep Tayyip Erdoğan Üniversitesi', shortName: 'RTEÜ', city: 'Rize', type: 'devlet', lat: 41.0365, lng: 40.4938 },
  { domain: 'artvin.edu.tr', name: 'Artvin Çoruh Üniversitesi', shortName: 'AÇÜ', city: 'Artvin', type: 'devlet', lat: 41.1856, lng: 41.8358 },

  // Doğu & Güneydoğu Anadolu
  { domain: 'atauni.edu.tr', name: 'Atatürk Üniversitesi', shortName: 'ATAÜNİ', city: 'Erzurum', type: 'devlet', lat: 39.8998, lng: 41.2428 },
  { domain: 'erzurum.edu.tr', name: 'Erzurum Teknik Üniversitesi', shortName: 'ETÜ', city: 'Erzurum', type: 'devlet', lat: 39.9278, lng: 41.2248 },
  { domain: 'firat.edu.tr', name: 'Fırat Üniversitesi', shortName: 'FÜ', city: 'Elazığ', type: 'devlet', lat: 38.6815, lng: 39.1932 },
  { domain: 'inonu.edu.tr', name: 'İnönü Üniversitesi', shortName: 'İNÜ', city: 'Malatya', type: 'devlet', lat: 38.3324, lng: 38.4368 },
  { domain: 'ozal.edu.tr', name: 'Malatya Turgut Özal Üniversitesi', shortName: 'MTÜ', city: 'Malatya', type: 'devlet', lat: 38.4215, lng: 38.3688 },
  { domain: 'yyu.edu.tr', name: 'Van Yüzüncü Yıl Üniversitesi', shortName: 'YYÜ', city: 'Van', type: 'devlet', lat: 38.5718, lng: 43.2856 },
  { domain: 'gantep.edu.tr', name: 'Gaziantep Üniversitesi', shortName: 'GAÜN', city: 'Gaziantep', type: 'devlet', lat: 37.0394, lng: 37.3145 },
  { domain: 'gibtu.edu.tr', name: 'Gaziantep İslam Bilim ve Teknoloji Üniversitesi', shortName: 'GİBTÜ', city: 'Gaziantep', type: 'devlet', lat: 37.0195, lng: 37.3452 },
  { domain: 'hku.edu.tr', name: 'Hasan Kalyoncu Üniversitesi', shortName: 'HKÜ', city: 'Gaziantep', type: 'vakif', lat: 37.0185, lng: 37.4561 },
  { domain: 'sanko.edu.tr', name: 'Sanko Üniversitesi', shortName: 'SANKO', city: 'Gaziantep', type: 'vakif', lat: 37.0684, lng: 37.3728 },
  { domain: 'dicle.edu.tr', name: 'Dicle Üniversitesi', shortName: 'DÜ', city: 'Diyarbakır', type: 'devlet', lat: 37.9165, lng: 40.2708 },
  { domain: 'harran.edu.tr', name: 'Harran Üniversitesi', shortName: 'HRÜ', city: 'Şanlıurfa', type: 'devlet', lat: 37.1695, lng: 39.0005 },
  { domain: 'adiyaman.edu.tr', name: 'Adıyaman Üniversitesi', shortName: 'ADYÜ', city: 'Adıyaman', type: 'devlet', lat: 37.7458, lng: 38.2291 },
  { domain: 'kilis.edu.tr', name: 'Kilis 7 Aralık Üniversitesi', shortName: 'KİYÜ', city: 'Kilis', type: 'devlet', lat: 36.7165, lng: 37.1145 },
  { domain: 'artuklu.edu.tr', name: 'Mardin Artuklu Üniversitesi', shortName: 'MAÜ', city: 'Mardin', type: 'devlet', lat: 37.3422, lng: 40.7131 },
  { domain: 'batman.edu.tr', name: 'Batman Üniversitesi', shortName: 'BATÜ', city: 'Batman', type: 'devlet', lat: 37.7918, lng: 41.0578 },
  { domain: 'siirt.edu.tr', name: 'Siirt Üniversitesi', shortName: 'SİÜ', city: 'Siirt', type: 'devlet', lat: 37.9632, lng: 41.8551 },
  { domain: 'sirnak.edu.tr', name: 'Şırnak Üniversitesi', shortName: 'ŞÜ', city: 'Şırnak', type: 'devlet', lat: 37.5152, lng: 42.4568 },
  { domain: 'hakkari.edu.tr', name: 'Hakkari Üniversitesi', shortName: 'HÜ', city: 'Hakkari', type: 'devlet', lat: 37.5738, lng: 43.7392 },
  { domain: 'beu.edu.tr', name: 'Bitlis Eren Üniversitesi', shortName: 'BEÜ', city: 'Bitlis', type: 'devlet', lat: 38.4812, lng: 42.1642 },
  { domain: 'alparslan.edu.tr', name: 'Muş Alparslan Üniversitesi', shortName: 'MAUN', city: 'Muş', type: 'devlet', lat: 38.7712, lng: 41.4301 },
  { domain: 'bingol.edu.tr', name: 'Bingöl Üniversitesi', shortName: 'BÜ', city: 'Bingöl', type: 'devlet', lat: 38.9022, lng: 40.4878 },
  { domain: 'munzur.edu.tr', name: 'Munzur Üniversitesi', shortName: 'MÜ', city: 'Tunceli', type: 'devlet', lat: 39.0695, lng: 39.5218 },
  { domain: 'ebyu.edu.tr', name: 'Erzincan Binali Yıldırım Üniversitesi', shortName: 'EBYÜ', city: 'Erzincan', type: 'devlet', lat: 39.7235, lng: 39.4198 },
  { domain: 'agri.edu.tr', name: 'Ağrı İbrahim Çeçen Üniversitesi', shortName: 'AİÇÜ', city: 'Ağrı', type: 'devlet', lat: 39.7368, lng: 43.0592 },
  { domain: 'igdir.edu.tr', name: 'Iğdır Üniversitesi', shortName: 'IĞDÜ', city: 'Iğdır', type: 'devlet', lat: 39.8112, lng: 44.0752 },
  { domain: 'kafkas.edu.tr', name: 'Kafkas Üniversitesi', shortName: 'KAÜ', city: 'Kars', type: 'devlet', lat: 40.5795, lng: 43.0588 },
  { domain: 'ardahan.edu.tr', name: 'Ardahan Üniversitesi', shortName: 'ARÜ', city: 'Ardahan', type: 'devlet', lat: 41.1322, lng: 42.7852 },

  // KKTC Üniversiteleri (Türkiye YKS / .edu.tr)
  { domain: 'emu.edu.tr', name: 'Doğu Akdeniz Üniversitesi', shortName: 'DAÜ', city: 'KKTC', type: 'vakif', lat: 35.1449, lng: 33.9089 },
  { domain: 'neu.edu.tr', name: 'Yakın Doğu Üniversitesi', shortName: 'YDÜ', city: 'KKTC', type: 'vakif', lat: 35.2286, lng: 33.3212 },
  { domain: 'ciu.edu.tr', name: 'Uluslararası Kıbrıs Üniversitesi', shortName: 'UKÜ', city: 'KKTC', type: 'vakif', lat: 35.2179, lng: 33.4137 },
  { domain: 'gau.edu.tr', name: 'Girne Amerikan Üniversitesi', shortName: 'GAÜ', city: 'KKTC', type: 'vakif', lat: 35.3358, lng: 33.2712 },
  { domain: 'eul.edu.tr', name: 'Lefke Avrupa Üniversitesi', shortName: 'LAÜ', city: 'KKTC', type: 'vakif', lat: 35.1281, lng: 32.8482 },
];

// Deduplicated domain lookup index (root domain + aliases)
const DOMAIN_INDEX = new Map<string, TurkishUniversity>();
for (const uni of TURKISH_UNIVERSITIES) {
  DOMAIN_INDEX.set(uni.domain.toLowerCase(), uni);
  if (uni.aliases) {
    for (const alias of uni.aliases) {
      DOMAIN_INDEX.set(alias.toLowerCase(), uni);
    }
  }
}

export const UNIQUE_UNIVERSITIES: readonly TurkishUniversity[] = Array.from(
  new Map(TURKISH_UNIVERSITIES.map((u) => [u.domain, u])).values(),
).sort((a, b) => a.name.localeCompare(b.name, 'tr'));

export function normalizeTurkish(value: string): string {
  return value
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u')
    .trim();
}

export interface EduEmailValidationResult {
  isValid: boolean;
  normalizedEmail: string;
  domain: string;
  university: TurkishUniversity | null;
  error?: string;
}

const STRICT_EMAIL_REGEX = /^[a-z0-9._%+-]{1,64}@[a-z0-9.-]{3,253}$/;

/**
 * Katı .edu.tr doğrulayıcı:
 * - Yalnızca *.edu.tr (ve istisnai resmi TR vakıf domain'i sabanciuniv.edu) kabul edilir.
 * - Öğrenci alt domain'lerini (ogr.iu.edu.tr, std.yildiz.edu.tr, ug.bilkent.edu.tr vb.) ana üniversiteye çözer.
 * - Spoofing denemelerini (itu.edu.tr.evil.com, test@edu.tr, çift nokta vb.) engeller.
 */
export function validateTurkishEduEmail(rawEmail: string): EduEmailValidationResult {
  const normalizedEmail = rawEmail.trim().toLowerCase();

  if (!normalizedEmail) {
    return { isValid: false, normalizedEmail, domain: '', university: null, error: 'Üniversite e-posta adresi zorunludur.' };
  }

  if (!STRICT_EMAIL_REGEX.test(normalizedEmail) || normalizedEmail.includes('..')) {
    return { isValid: false, normalizedEmail, domain: '', university: null, error: 'Geçerli bir e-posta formatı girin.' };
  }

  const atParts = normalizedEmail.split('@');
  if (atParts.length !== 2) {
    return { isValid: false, normalizedEmail, domain: '', university: null, error: 'Geçersiz e-posta adresi.' };
  }

  const domain = atParts[1] ?? '';

  // Sabancı Üniversitesi'nin resmi öğrenci uzantısı @sabanciuniv.edu'dur
  const isSabanci = domain === 'sabanciuniv.edu' || domain.endsWith('.sabanciuniv.edu');
  const isEduTr = domain.endsWith('.edu.tr') && domain.length > '.edu.tr'.length;

  if (!isEduTr && !isSabanci) {
    return {
      isValid: false,
      normalizedEmail,
      domain,
      university: null,
      error: 'UniFinder yalnızca .edu.tr üniversite e-posta adresleriyle kullanılabilir.',
    };
  }

  // Exact match veya alt domain çözümleme (örn: std.yildiz.edu.tr -> yildiz.edu.tr)
  const labels = domain.split('.');
  if (labels.some((label) => label.length === 0 || label.startsWith('-') || label.endsWith('-'))) {
    return { isValid: false, normalizedEmail, domain, university: null, error: 'Geçersiz üniversite alan adı.' };
  }

  let matchedUniversity: TurkishUniversity | null = DOMAIN_INDEX.get(domain) ?? null;

  if (!matchedUniversity) {
    for (let i = 1; i < labels.length - 1; i++) {
      const candidate = labels.slice(i).join('.');
      const found = DOMAIN_INDEX.get(candidate);
      if (found) {
        matchedUniversity = found;
        break;
      }
    }
  }

  // Katalogda henüz olmayan resmi .edu.tr üniversite alt domain'leri için güvenli fallback
  const fallbackUniversity: TurkishUniversity = matchedUniversity ?? {
    domain: isEduTr && labels.length >= 3 ? labels.slice(-3).join('.') : domain,
    name: `${(labels[labels.length - 3] ?? domain).toUpperCase()} Üniversitesi`,
    shortName: (labels[labels.length - 3] ?? domain).toUpperCase(),
    city: 'Türkiye',
    type: 'devlet',
    lat: 39.9334,
    lng: 32.8597,
  };

  return {
    isValid: true,
    normalizedEmail,
    domain,
    university: fallbackUniversity,
  };
}

export function searchUniversities(query: string, limit = 15): TurkishUniversity[] {
  const q = normalizeTurkish(query);
  if (q.length < 2) return UNIQUE_UNIVERSITIES.slice(0, limit);
  return UNIQUE_UNIVERSITIES.filter(
    (u) =>
      normalizeTurkish(u.name).includes(q) ||
      normalizeTurkish(u.shortName).includes(q) ||
      normalizeTurkish(u.city).includes(q) ||
      u.domain.includes(q),
  ).slice(0, limit);
}

export const FACULTIES: readonly string[] = [
  'Açık ve Uzaktan Öğretim Fakültesi',
  'Bilgisayar ve Bilişim Fakültesi',
  'Deniz Bilimleri Fakültesi',
  'Denizcilik Fakültesi',
  'Diş Hekimliği Fakültesi',
  'Eczacılık Fakültesi',
  'Edebiyat Fakültesi',
  'Eğitim Bilimleri Fakültesi',
  'Eğitim Fakültesi',
  'Fen Fakültesi',
  'Fen-Edebiyat Fakültesi',
  'Güzel Sanatlar Fakültesi',
  'Havacılık ve Uzay Bilimleri Fakültesi',
  'Hemşirelik Fakültesi',
  'Hukuk Fakültesi',
  'İktisadi ve İdari Bilimler Fakültesi',
  'İktisat Fakültesi',
  'İlahiyat Fakültesi',
  'İletişim Fakültesi',
  'İnsan ve Toplum Bilimleri Fakültesi',
  'İslami İlimler Fakültesi',
  'İşletme Fakültesi',
  'Konservatuvar',
  'Mimarlık Fakültesi',
  'Mühendislik Fakültesi',
  'Mühendislik ve Doğa Bilimleri Fakültesi',
  'Mühendislik ve Mimarlık Fakültesi',
  'Orman Fakültesi',
  'Sağlık Bilimleri Fakültesi',
  'Sanat ve Tasarım Fakültesi',
  'Sivil Havacılık Yüksekokulu',
  'Siyasal Bilgiler Fakültesi',
  'Sosyal ve Beşeri Bilimler Fakültesi',
  'Spor Bilimleri Fakültesi',
  'Su Ürünleri Fakültesi',
  'Teknoloji Fakültesi',
  'Tıp Fakültesi',
  'Ticari Bilimler Fakültesi',
  'Turizm Fakültesi',
  'Uygulamalı Bilimler Fakültesi',
  'Veteriner Fakültesi',
  'Ziraat Fakültesi',
];

export const DEPARTMENTS: readonly string[] = [
  'Acil Yardım ve Afet Yönetimi',
  'Alman Dili ve Edebiyatı',
  'Antrenörlük Eğitimi',
  'Antropoloji',
  'Arkeoloji',
  'Astronomi ve Uzay Bilimleri',
  'Bankacılık ve Finans',
  'Beden Eğitimi ve Spor Öğretmenliği',
  'Beslenme ve Diyetetik',
  'Bilgisayar Mühendisliği',
  'Bilgisayar ve Öğretim Teknolojileri Öğretmenliği',
  'Bilişim Sistemleri Mühendisliği',
  'Biyoloji',
  'Biyomedikal Mühendisliği',
  'Biyomühendislik',
  'Coğrafya',
  'Çalışma Ekonomisi ve Endüstri İlişkileri',
  'Çeviribilim',
  'Çevre Mühendisliği',
  'Çocuk Gelişimi',
  'Deniz Ulaştırma İşletme Mühendisliği',
  'Dijital Oyun Tasarımı',
  'Dil ve Konuşma Terapisi',
  'Diş Hekimliği',
  'Ebelik',
  'Eczacılık',
  'Ekonometri',
  'Elektrik Mühendisliği',
  'Elektrik-Elektronik Mühendisliği',
  'Elektronik ve Haberleşme Mühendisliği',
  'Endüstri Mühendisliği',
  'Endüstriyel Tasarım',
  'Enerji Sistemleri Mühendisliği',
  'Ergoterapi',
  'Felsefe',
  'Fizik',
  'Fizyoterapi ve Rehabilitasyon',
  'Fotoğraf',
  'Gastronomi ve Mutfak Sanatları',
  'Gazetecilik',
  'Gemi İnşaatı ve Gemi Makineleri Mühendisliği',
  'Genetik ve Biyomühendislik',
  'Gıda Mühendisliği',
  'Görsel İletişim Tasarımı',
  'Grafik Tasarım',
  'Halkla İlişkiler ve Tanıtım',
  'Harita Mühendisliği',
  'Havacılık Yönetimi',
  'Havacılık ve Uzay Mühendisliği',
  'Hemşirelik',
  'Heykel',
  'Hukuk',
  'İç Mimarlık',
  'İktisat',
  'İlahiyat',
  'İngiliz Dili ve Edebiyatı',
  'İngilizce Öğretmenliği',
  'İnsan Kaynakları Yönetimi',
  'İnşaat Mühendisliği',
  'İstatistik',
  'İşletme',
  'Jeofizik Mühendisliği',
  'Jeoloji Mühendisliği',
  'Kamu Yönetimi',
  'Kimya',
  'Kimya Mühendisliği',
  'Kontrol ve Otomasyon Mühendisliği',
  'Lojistik Yönetimi',
  'Maden Mühendisliği',
  'Makine Mühendisliği',
  'Maliye',
  'Matematik',
  'Matematik Öğretmenliği',
  'Medya ve İletişim',
  'Mekatronik Mühendisliği',
  'Metalurji ve Malzeme Mühendisliği',
  'Mimarlık',
  'Moda Tasarımı',
  'Moleküler Biyoloji ve Genetik',
  'Mütercim-Tercümanlık',
  'Müzik',
  'Odyoloji',
  'Okul Öncesi Öğretmenliği',
  'Orman Mühendisliği',
  'Otomotiv Mühendisliği',
  'Pazarlama',
  'Petrol ve Doğalgaz Mühendisliği',
  'Peyzaj Mimarlığı',
  'Pilotaj',
  'Psikoloji',
  'Radyo, Televizyon ve Sinema',
  'Rehberlik ve Psikolojik Danışmanlık',
  'Reklamcılık',
  'Resim',
  'Sahne Sanatları',
  'Sanat Tarihi',
  'Siber Güvenlik',
  'Sinema ve Televizyon',
  'Siyaset Bilimi ve Uluslararası İlişkiler',
  'Sosyoloji',
  'Sosyal Hizmet',
  'Spor Yöneticiliği',
  'Şehir ve Bölge Planlama',
  'Tarih',
  'Tekstil Mühendisliği',
  'Tıp',
  'Tiyatro',
  'Turizm İşletmeciliği',
  'Türk Dili ve Edebiyatı',
  'Uçak Mühendisliği',
  'Uluslararası İlişkiler',
  'Uluslararası Ticaret ve Finans',
  'Veri Bilimi',
  'Veteriner Hekimliği',
  'Yapay Zeka Mühendisliği',
  'Yazılım Mühendisliği',
  'Yeni Medya',
  'Yönetim Bilişim Sistemleri',
  'Ziraat Mühendisliği',
];

export const CLASS_YEARS = [
  'Hazırlık',
  '1. Sınıf',
  '2. Sınıf',
  '3. Sınıf',
  '4. Sınıf',
  '5. Sınıf',
  '6. Sınıf',
  'Yüksek Lisans',
  'Doktora',
] as const;

export type ClassYear = (typeof CLASS_YEARS)[number];

export function searchList(query: string, items: readonly string[], limit = 12): string[] {
  const q = normalizeTurkish(query);
  if (q.length < 1) return items.slice(0, limit);
  return items.filter((item) => normalizeTurkish(item).includes(q)).slice(0, limit);
}
