import schoolData from '../data/finland.json' with {type:'json'};
import {cap, day, DAYS, fi, holidays, parse, SLUGS, YEARS} from './calendar.mjs';
import {photo, PHOTO_CREDITS} from './photos.mjs';
import {esc} from './ui.mjs';

const credits = new Map(PHOTO_CREDITS.map(p => [p.id, p]));
const years = new Map(YEARS.map(y => [y, holidays(y)]));
const dateText = iso => cap(DAYS[day(parse(iso))]) + ' ' + fi(parse(iso));
const slugify = name => name.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
const schoolHolidays = new Map(schoolData.schoolCalendars.filter(r => r.status === 'published_by_provider' && r.winterBreak?.length === 2).map(r => [
  '/koulujen-lomat/' + slugify(r.municipality) + '/' + r.academicYear.replace('/', '-') + '/', r
]));

function illustrated(id, heading, copy, href, label, when = '') {
  const picture = credits.get(id);
  if (!picture?.alt || !picture.source || !picture.license) throw Error('Valokuvan tiedot puuttuvat: ' + id);
  return '<section class="calendar-story">' +
    '<figure>' + photo(id, {sizes: '(max-width: 700px) 92vw, (max-width: 1200px) 38vw, 440px'}) +
    '<figcaption>' + esc(picture.caption || picture.alt) +
    ' <a href="/valokuvat-ja-lisenssit/#kuva-' + esc(id) + '">Kuvan tiedot ja lisenssi</a></figcaption></figure>' +
    '<div>' + (when ? '<time datetime="' + esc(when) + '">' + esc(dateText(when)) + '</time>' : '') +
    '<h2>' + esc(heading) + '</h2><p>' + esc(copy) + '</p><a href="' + esc(href) + '">' + esc(label) + '</a></div></section>';
}

// The photograph illustrates a particular custom, not a prediction of local conditions.
const features = {
  '/juhlapyhat/eduskuntavaalit/': ['holiday-eduskuntavaalit','Missä äänestät vaalipäivänä?', 'Eduskuntatalo on kansanedustajien työpaikka. Oma äänestyspaikkasi on merkitty äänioikeusilmoitukseen. Jos olet tuolloin muualla, selvitä jo etukäteen sinulle sopivan ennakkoäänestyspaikan aukioloajat.', '/blogi/eduskuntavaalit-2027-aanestyspaiva/', 'Vertaa ennakkoäänestystä ja vaalipäivää', years.get(2027).find(e => e.slug === 'eduskuntavaalit').date],
  '/nimipaivat/': ['arki-kahvi','Kenen vuoro on kutsua kahville?', 'Jos perheessä on monta samannimistä, lisää nimipäivä kalenteriin vain kerran. Kirjoita onnittelulistaan jokaisen nimi erikseen. Tarkista ensin, minkä nimipäiväkalenterin mukaan kukin viettää päiväänsä.', '/perhekalenteri/', 'Suunnittele yhteiset kahvit perhekalenterissa'],
  '/syntymapaivakalenteri/': ['arki-kakku','Kaksi päivää samalle syntymäpäivälle', 'Merkitse syntymäpäivä vuosittain toistuvaksi ja kahvikutsut erikseen juuri tälle vuodelle. Näin ensi vuonna kalenteriin jää oikea merkkipäivä, vaikka juhlat pidettäisiin nyt jo edellisenä lauantaina.', '/viikkokalenteri/', 'Varaa valmisteluille aikaa viikkonäkymästä'],
  '/kellonsiirto/': ['arki-aika','Kumpaa aikaa matkalippu näyttää?', 'Jos matka osuu kellonsiirtoyöhön, tallenna lähtö ja saapuminen omine paikallisaikoineen. Syksyllä sama kellonaika voi esiintyä kahdesti. Tarkista silloin vuoro lähtöaseman ja junan numeron perusteella.', '/viikkokalenteri/', 'Avaa matkaviikko kalenterissa'],
  '/kybermaanantai/': ['arki-verkko','Mihin aikaan tarjous päättyy?', 'Kaupan käyttämä aikavyöhyke voi poiketa Suomen ajasta. Kirjaa ostoksen viereen viimeinen voimassaoloaika, hinta toimituskuluineen ja arvioitu saapumispäivä. Vertaa vastaavaa tuotetta perjantailta tallentamaasi hintaan.', '/musta-perjantai/', 'Katso mustan perjantain päivämäärä'],
  '/musta-perjantai/': ['arki-kauppa','Ota vertailuhinta talteen ajoissa', 'Kirjoita tuotteen tarkka malli, pakkauskoko ja toimituskulut muistiin ennen tarjousviikkoa. Jos päätät odottaa maanantaihin, tarkista ensin, milloin perjantain tarjous päättyy.', '/kybermaanantai/', 'Katso, milloin kybermaanantai alkaa'],
  '/auringonpimennys/': ['arki-auringonpimennys','Saman pimennyksen näkymä vaihtelee paikkakunnittain', 'Kuvan tumma kiekko näyttää yhden historiallisen pimennyksen vaiheen. Kun valitset oman havaintopaikkasi, vertaa pimennyksen syvimmän vaiheen kellonaikaa paikalliseen auringonnousuun ja auringonlaskuun.', '/auringonnousu-ja-lasku/', 'Hae paikkakuntasi aurinkoajat'],
  '/kuunpimennys/': ['arki-kuunpimennys','Näkyykö koko pimennys?', 'Vertaa Kuun nousuaikaa pimennyksen alkuun. Jos Kuu nousee kesken pimennyksen, etsi jo etukäteen paikka, jossa rakennukset tai metsä eivät peitä horisonttia noususuunnassa.', '/kuun-nousu-ja-lasku/', 'Katso Kuun nousu ja lasku havaintopaikalla'],
  '/perseidit/': ['arki-perseidit','Minkä päivän kohdalle havainto kuuluu?', 'Jos näet meteorin yhdeltä yöllä, päivämäärä on jo vaihtunut. Kirjoita muistiin havaintojakson alku ja loppu sekä pilvisyys. Silloin voit verrata kahden yön havaintoja myös silloin, kun toinen ilta jäi lyhyeksi.', '/kuun-vaiheet/', 'Vertaa öiden kuutamoa'],
  '/tahtitieteellinen-kalenteri/': ['arki-taivas','Valitse havaintoyö omalta paikkakunnaltasi', 'Chilessä otettu kuva näyttää, miten Linnunrata erottuu pimeällä taivaalla. Suomen kesäöinä taivas voi jäädä valoisaksi auringonlaskun jälkeenkin. Tarkista hämärän vaiheet ja katso, mihin aikaan Kuu on horisontin alapuolella.', '/auringonnousu-ja-lasku/', 'Katso hämärän ajankohdat'],
  '/paivalaskuri/': ['arki-aika','Kuinka kauan on aikaa lähtöön?', 'Jos juna lähtee kello 16.20 ja haluat olla laiturilla varttia ennen lähtöä, varaa aikaa kello 16.05 asti. Kun kävelymatka vie 25 minuuttia, aseta laskurin tavoitteeksi kello 15.40. Kalenteriin jää junan lähtöaika, ja laskuri kertoo, milloin pitää lähteä kotoa.', '/kellonsiirto/', 'Tarkista kellonsiirto ennen yömatkaa'],
  '/karkausvuosi/': ['arki-karkauspaiva','Karkauspäivä osuu tiistaille vuonna 2028','Jos merkitset syntymäpäivän 29. helmikuuta, kokeile myös miltä toistuva tapahtuma näyttää vuonna 2029. Päivää ei silloin ole. Jos haluat onnitella joka vuosi, sovi juhlapäivä erikseen ja tee tavallisille vuosille oma muistutus.', '/kalenteri/2028/helmikuu/', 'Avaa helmikuu 2028 ja katso koko viikko', '2028-02-29'],
  '/kausimuistutukset/': ['arki-syksy','Kun syysilta lyhenee', 'Jos suunnittelet iltakävelyä tai pihatöitä samaan aikaan joka viikko, vertaa tämän viikon auringonlaskua kuukauden päähän. Siirrä toistuvaa muistutusta aikaisemmaksi siitä viikosta alkaen, jolloin valo ei enää riitä.', '/paivan-pituus/', 'Vertaa päivän pituutta eri päivinä'],
};

// Choose an occasion in the displayed month. Some months have no public holiday.
// The short story may then relate to a custom, a school break or a day of observance.
function occasion(year, slug, id, text, title, target, linkLabel) {
  const e = years.get(year).find(e => e.slug === slug);
  if (!e) throw Error('Merkkipäivä puuttuu: ' + year + '/' + slug);
  const image = id || PHOTO_CREDITS.find(p => p.applicableSlugs?.includes(slug))?.id;
  return illustrated(image, title || e.name, text, target || '/juhlapyhat/' + e.slug + '/', linkLabel || 'Lue lisää päivästä ja katso muut vuodet', e.date);
}

function flags(year, month) {
  const row = (slug, ...rest) => occasion(year, slug, ...rest);
  switch (month) {
    case 1: return row('runebergin-paiva','arki-porvoo','Tammikuun jälkeen ensimmäinen vakiintunut liputuspäivä on Runebergin päivä. Porvoossa runoilijan kotitalo on säilynyt museona. Jos päivästä vastaa taloyhtiössä uusi liputtaja, sopikaa vuorosta jo tammikuussa.', 'Katse helmikuun ensimmäiseen liputukseen');
    case 2: return row('runebergin-paiva','arki-porvoo','Kansallisrunoilijan syntymäpäivää vietetään 5. helmikuuta. Taloyhtiön kalenterissa Runebergin päivän ja Kalevalan päivän väliin jää useita viikkoja. Varaa kummallekin oma liputusvuoro.');
    case 3: return row('minna-canthin-paiva',null,'Kirjailija Minna Canthin syntymäpäivänä liputetaan myös tasa-arvon puolesta. Nämä ovat saman maaliskuisen liputuspäivän kaksi nimeä, joten taloyhtiön vuorolistaan riittää yksi merkintä.');
    case 4: return year===2027
      ? row('eduskuntavaalit','holiday-eduskuntavaalit','Vuonna 2027 huhtikuun liputuksiin kuuluu myös eduskuntavaalipäivä. Liputus koskee varsinaista vaalipäivää. Ennakkoäänestyksen päivät kannattaa merkitä henkilökohtaiseen kalenteriin erikseen.')
      : row('agricolan-paiva',null,'Mikael Agricolan päivää kutsutaan myös suomen kielen päiväksi. Koulun tai kirjaston ohjelmaan voi liittää vanhan ja nykyisen kirjoitusasun vertailun sekä sen jälkeen yhteisen lukuhetken.');
    case 5: return row('aitienpaiva','arki-omenankukka',year===2027?'Vuonna 2027 äitienpäivä ja Eurooppa-päivä ovat molemmat 9. toukokuuta. Jos hoidat taloyhtiön liputusta, varaa päivälle yksi vuoro ja merkitse sen yhteyteen molemmat aiheet.':'Äitienpäivä on toukokuun toinen sunnuntai. Liputuspäivä määräytyy sunnuntain mukaan, joten edellisen vuoden päivämäärää ei kannata kopioida sellaisenaan.');
    case 6: return row('juhannuspaiva',null,'Juhannuksena Suomen lipun päivän liputus alkaa jo aattona ja jatkuu yön yli. Jos liputusvuoro vaihtuu kesken juhlan, sopikaa etukäteen, kuka laskee lipun juhannuspäivän iltana.');
    case 7: return row('eino-leinon-paiva',null,'Runon ja suven päivää vietetään Eino Leinon syntymäpäivänä. Kesälomien ajaksi laadittavassa liputuslistassa heinäkuun vuoro kannattaa sopia ennen juhannusta.');
    case 8: return row('suomen-luonnon-paiva','arki-kallio','Elokuun viimeinen lauantai on Suomen luonnon päivä. Jos päivä kuluu retkellä, muista sopia myös illan lipunlaskusta.');
    case 9: return row('miina-sillanpaan-paiva','holiday-sillanpaa','Syyskuun lopulla kannattaa tarkistaa heti kuunvaihteen vuoro. Lokakuun ensimmäisenä päivänä liputetaan Miina Sillanpään ja kansalaisvaikuttamisen kunniaksi.', 'Seuraava valtakunnallinen liputus lokakuun alussa');
    case 10: return row('aleksis-kiven-paiva','arki-kivi','Aleksis Kiven päivänä liputetaan suomalaiselle kirjallisuudelle. Kuvassa on Siuntion Fanjunkars, jossa kirjailijan työtä esitellään nykyään museokävijöille.');
    case 11: return row('ruotsalaisuuden-paiva',null,'Ruotsalaisuuden päivä on aina 6. marraskuuta. Pyhäinpäivä puolestaan sijoittuu lauantaille, joten vain joinakin vuosina nämä kaksi merkintää osuvat yhteen.');
    default: return row('itsenaisyyspaiva','arki-lippu','Itsenäisyyspäivänä lippu lasketaan vasta kello 20. Joulukuun pimeydessä auringonlaskun aika olisi liian varhainen. Sovi illan tehtävästä samalla kun järjestät lipunnoston.', 'Itsenäisyyspäivän liputus ja iltaperinteet','/blogi/itsenaisyyspaiva-2027-liputus-ja-kynttilat/','Lue liputuksesta ja kahdesta kynttilästä');
  }
}

function calendarMonth(year, month, observance) {
  const events = years.get(year);
  const occurs = slug => events.some(e => e.slug === slug && Number(e.date.slice(5,7)) === month);
  const row = (slug, ...rest) => occasion(year, slug, ...rest);
  switch (month) {
    case 1: return observance
      ? row('holokaustin-uhrien-muistopaiva', null, 'Tammikuun 27. päivänä muistetaan holokaustin uhreja. Jos järjestät koulussa muistotilaisuuden, varaa keskustelulle oma tuntinsa ja merkitse kalenteriin myös ajankohta, jolloin tutustutte lähteisiin.')
      : row('loppiainen','arki-lumipuut','Loppiainen päättää monessa kodissa jouluajan. Jos suunnittelet paluuta lomalta, tarkista erikseen koulun kevätlukukauden ensimmäinen päivä. Se voi vaihdella paikkakunnittain.');
    case 2:
      if (occurs('laskiaistiistai')) return row('laskiaistiistai',observance?'arki-puistossa':'arki-simberg','Laskiainen siirtyy pääsiäisen mukana. Jos haluat viettää laskiaista mäessä jo sunnuntaina, etsi kalenterista laskiaistiistaita edeltävä viikonloppu. Paikkakunnan talviloma voi olla aivan toisella viikolla.');
      return row('ystavanpaiva',null,'Tänä vuonna laskiaistiistai osuu vasta maaliskuulle. Helmikuun puoliväliin voi sen sijaan varata yhteisen iltapäivän ystävän kanssa. Ystävänpäivä on merkkipäivä ja monelle tavallinen työpäivä.');
    case 3:
      if (occurs('palmusunnuntai')) return row('palmusunnuntai','arki-paju','Jos kotonasi virvotaan palmusunnuntaina, koristele oksat edellisenä päivänä. Paikallinen tapa kannattaa tarkistaa etukäteen, sillä osassa Suomea virpojat kiertävät vasta pääsiäislauantaina.');
      return occurs('laskiaistiistai')
        ? row('laskiaistiistai','arki-puistossa','Myöhäinen pääsiäinen siirtää laskiaistiistain tänä vuonna maaliskuulle. Vertaa päivää oman koulun talvilomaan, jos suunnittelet yhteistä mäkipäivää.')
        : row('minna-canthin-paiva',null,'Tänä vuonna pääsiäisviikonloppu on vasta huhtikuussa. Maaliskuun 19. päivänä muistetaan Minna Canthia, jonka syntymäpäivä on myös tasa-arvon päivä.');
    case 4:
      if (observance) return row('agricolan-paiva','arki-lukeminen','Suomen kielen päiväksi voi valita ääneen luettavan tekstin. Jos varaat kirjan kirjastosta, merkitse noutopäivä jo edelliselle viikolle, jotta ehdit harjoitella lukemista.');
      if (occurs('paasiaispaiva')) return row('paasiaispaiva',null,year===2029?'Pääsiäinen ylittää tänä vuonna kuukauden rajan. Pitkäperjantai on jo maaliskuussa. Jos teet huhtikuun työvuorolistan, tarkista myös maaliskuun viimeinen viikonloppu.':'Pääsiäissunnuntai ja toinen pääsiäispäivä ovat eri päiviä. Jos lähdet pitkälle viikonloppumatkalle, merkitse myös maanantain paluuaika ja tarkista pyhäliikenteen aikataulu.');
      return row('eduskuntavaalit','holiday-eduskuntavaalit','Pääsiäisen pyhät olivat tänä vuonna maaliskuussa. Huhtikuun vaalisunnuntaille voi varata ajan äänestämiseen. Jos et ole kotipaikkakunnalla, tarkista ennakkoäänestysajat ajoissa.');
    case 5: return observance
      ? row('aitienpaiva','arki-omenankukka','Jos kutsut perheen koolle, merkitse sekä äitienpäivä että mahdollinen yhteinen lounas omiin kalenterikohtiinsa. Juhlapäivä pysyy kuukauden toisena sunnuntaina, vaikka tapaaminen siirtyisi.')
      : row('helatorstai',null,'Helatorstai osuu aina torstaille. Jos työskentelet maanantaista perjantaihin ja helatorstai on sinulle vapaa, seuraavan perjantain lomalla saat torstaista sunnuntaihin neljä vapaapäivää.');
    case 6: return observance
      ? row('ahvenanmaan-itsehallintopaiva',null,'Ahvenanmaan itsehallintopäivä on 9. kesäkuuta. Jos olet matkalla saaristossa, tarkista paikallinen tapahtumaohjelma ja viimeisen paluuyhteyden lähtöaika erikseen.')
      : row('juhannusaatto','arki-sauna','Juhannusaatto ja juhannuspäivä näkyvät vierekkäin. Varaa mökkimatka ja saunavuoro oikealle päivälle. Tarkista aaton työaika omalta työpaikalta ennen kuin sovit lähdöstä.');
    case 7: return row('eino-leinon-paiva',observance?null:'arki-kallio','Heinäkuun 6. päivä on runon ja suven päivä. Se näkyy kalenterissa liputuksena, mutta ei tuo yleistä vapaapäivää. Yhteisen runoretken voi sopia myös lähimmälle vapaalle viikonlopulle.');
    case 8: return observance
      ? row('tove-janssonin-paiva',null,'Tove Janssonin syntymäpäivänä voi tutustua sekä hänen kuvataiteeseensa että kirjoihinsa. Jos suunnittelet vierailua näyttelyyn, tarkista juuri kyseisen viikonpäivän aukiolo.')
      : row('suomen-luonnon-paiva','arki-kallio','Elokuun lopussa retkelle riittää usein valoa vielä työpäivän jälkeen. Pidemmälle reitille voi varata Suomen luonnon päivän, joka on aina lauantai. Tarkista paluumatkaa varten paikallinen auringonlasku.');
    case 9: return row('yrittajan-paiva','arki-syksy','Syyskuun 5. päivä on yrittäjän päivä. Jos koululuokka vierailee paikallisessa yrityksessä, sovi vierailuaika erikseen. Merkkipäivä voi osua viikonlopulle eikä se itsessään muuta yrityksen aukioloa.');
    case 10: return observance
      ? row('aleksis-kiven-paiva','arki-kivi','Lokakuun 10. päivä on sekä Aleksis Kiven päivä että suomalaisen kirjallisuuden päivä. Kirjapiiriin voi valita vaikkapa katkelman Seitsemästä veljeksestä ja lukea sen yhdessä ääneen.')
      : row('aleksis-kiven-paiva','arki-korvapuustit','Lokakuun kirjallisuuspäivän kahvihetki on helppo sopia saman viikon viikonlopulle. Aleksis Kiven päivä on liputuspäivä, joten arkipäivälle osuvaa tapaamista varten kannattaa sopia kellonaika erikseen.', 'Kahvit ja kirja Aleksis Kiven päivänä');
    case 11: return observance
      ? row('isanpaiva',null,'Isänpäivä on marraskuun toinen sunnuntai. Jos lähetät kortin postitse, valitse lähetysmuistutukselle aiempi arkipäivä ja tarkista toimitusaika erikseen.')
      : row('pyhainpaiva',null,'Pyhäinpäivä on lauantai, jonka päivämäärä vaihtelee. Jos viet kynttilän haudalle jo perjantaina, merkitse vierailu erikseen. Muista tarkistaa hautausmaan omat ohjeet.');
    case 12: return observance
      ? row('itsenaisyyspaiva','arki-kynttilat','Kaksi kynttilää ikkunalla on itsenäisyyspäivän perinne. Jos lähdet illalla juhlaan, sammuta palavat kynttilät ennen lähtöä tai käytä paristokynttilöitä.', 'Itsenäisyyspäivän ilta','/blogi/itsenaisyyspaiva-2027-liputus-ja-kynttilat/','Mistä kahden kynttilän tapa tulee?')
      : row('jouluaatto','arki-joulutortut','Jouluaatto, joulupäivä ja tapaninpäivä seuraavat toisiaan. Jos tilaat tarjottavat leipomosta, tarkista erikseen viimeinen tilauspäivä ja aaton noutoaika.');
  }
}

export function calendarStory(path) {
  if (features[path]) return illustrated(...features[path]);
  const record = schoolHolidays.get(path);
  if (record) {
    const [start, end] = record.winterBreak;
    return illustrated(slugify(record.municipality), record.municipality + ' ja talviloma ' + start.slice(0,4),
      'Kunnan julkaisema talviloma on ' + fi(parse(start)) + '–' + fi(parse(end)) + '. Kun yhdistät eri koulujen loma-aikoja, vertaa erityisesti viimeistä koulupäivää ennen lomaa. Osa kunnista merkitsee jakson loppuun myös viikonlopun.',
      '/perhekalenteri/', 'Sovita perheen vapaat samaan kalenteriin');
  }
  const match = path.match(/^\/(juhlapyhat|merkkipaivat|liputuspaivat|pitkat-viikonloput)\/(?:(\d{4})\/)?(?:([a-z]+)\/)?$/);
  if (!match || path === '/juhlapyhat/') return '';
  const [, family, selectedYear, slug] = match;
  const month = SLUGS.indexOf(slug) + 1;
  if (slug && !month) return ''; // Individual holiday pages have a large photo of their own.
  const year = selectedYear ? Number(selectedYear) : YEARS[0];
  if (family === 'liputuspaivat') return flags(year, month);
  if (family === 'pitkat-viikonloput') return occasion(year, 'helatorstai','arki-sauna',
    'Jos viikonloppu ja helatorstai ovat vapaita, yksi lomapäivä perjantaina riittää neljän päivän taukoon. Tarkista ensin, ettei samalle perjantaille ole sovittu työvuoroa tai koulupäivää.',
    'Neljän päivän vapaa helatorstain ympärille','/lomasuunnittelija/','Kokeile perjantaita lomasuunnittelijassa');
  if (!month) return family === 'juhlapyhat'
    ? occasion(year,'juhannuspaiva','arki-sauna','Juhannuspäivä osuu aina lauantaille. Mökin vuokraajalle tärkeä päivämäärä on usein jo edeltävä perjantai. Tarkista milloin avaimet saa ja mihin aikaan ne pitää palauttaa.', 'Juhannusviikonlopun päivät')
    : occasion(year,'aleksis-kiven-paiva','arki-kivi','Suomalaisen kirjallisuuden päivää vietetään Aleksis Kiven syntymäpäivänä. Jos ohjelmassa on kirjailijakotiin tutustuminen, katso ensin museon syyskauden aukioloajat.', 'Kirjallisuusretki Aleksis Kiven päivänä');
  return calendarMonth(year, month, family === 'merkkipaivat');
}
