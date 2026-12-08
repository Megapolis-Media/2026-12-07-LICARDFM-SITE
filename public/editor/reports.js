// The dashboard and its exports share the same report snapshot and period.
(() => {
  'use strict';

  const metrics = [
    ['visitors', 'Посетители сайта'], ['visits', 'Посещения сайта'],
    ['radio', 'Запуски радио'], ['radioListeners', 'Слушатели радио'],
    ['record', 'Запуски пластинки'], ['recordListeners', 'Слушатели пластинки'],
    ['messages', 'Сообщения чата']
  ];
  const listeningMetrics = [
    ['listeners','Уникальные слушатели'], ['radioSeconds','Время радио, мин'], ['recordSeconds','Время пластинки, мин']
  ];
  const allMetrics = [...metrics,...listeningMetrics];
  const secondsMetric = key => key==='radioSeconds' || key==='recordSeconds';
  const minutesFormat = new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
  const minutes = value => value == null ? '—' : minutesFormat.format(value / 60);
  const displayMetric = (key,value) => secondsMetric(key)?minutes(value):count(value);
  const listeningNote='Слушатель — один браузер за период, даже если в нём включали оба источника. Время учитывает воспроизведение. При обрыве связи последние секунды могут не попасть в отчёт.';
  const yaMetrics = [['users', 'Посетители'], ['visits', 'Визиты'], ['pageviews', 'Просмотры']];
  const number = new Intl.NumberFormat('ru-RU');
  const dateText = value => new Date(value + 'T12:00:00Z').toLocaleDateString('ru-RU', {timeZone:'Europe/Moscow'});
  const count = n => n == null || !Number.isFinite(Number(n)) ? '—' : number.format(n);
  const formatDuration = seconds => seconds < 60 ? Math.round(seconds) + ' сек.' : Math.round(seconds / 60) + ' мин.';
  const rangeText = (from, to) => dateText(from) + ' – ' + dateText(to);
  const periodDays = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000) + 1;
  const iso = date => date.toISOString().slice(0,10);
  const today = () => iso(new Date(Date.now() + 3 * 3600000));
  const shift = (value, days) => iso(new Date(Date.parse(value) + days * 86400000));
  const encoder = new TextEncoder();
  const esc = text => String(text).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').replace(/[<>&"']/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'})[c]);

  function elem(tag, content, className) {
    const node = document.createElement(tag);
    if (content != null) node.textContent = content;
    if (className) node.className = className;
    return node;
  }
  function table(parent, headings, rows, label) {
    const scroller = elem('div', null, 'report-table');
    scroller.tabIndex = 0;
    scroller.setAttribute('aria-label', label);
    const t = elem('table'), head = t.createTHead().insertRow();
    headings.forEach(title => { const cell = elem('th', title); cell.scope='col'; head.append(cell); });
    const body = t.createTBody();
    rows.forEach(values => {const row = body.insertRow(); values.forEach(value => row.insertCell().textContent=value);});
    scroller.append(t);
    parent.append(scroller);
  }
  function addTiles(parent, fields, source, compact=false) {
    const grid=elem('dl',null,compact?'report-tiles report-tiles-small':'report-tiles');
    for (const [key,title] of fields) {
      const tile=elem('div');
      tile.append(elem('dt',title),elem('dd',displayMetric(key,source[key])));
      grid.append(tile);
    }
    parent.append(grid);
  }
  function audioTrend(daily) {
    if (!daily.length) return [];
    const sorted = [...daily].sort((a,b)=>a.day.localeCompare(b.day));
    const size = Math.ceil(sorted.length / 7);
    const groups = [];
    for(let i=0;i<sorted.length;i+=size){
      const rows=sorted.slice(i,i+size), first=rows[0].day, last=rows[rows.length-1].day;
      groups.push({label:dateText(first).slice(0,5)+(first===last?'':'–'+dateText(last).slice(0,5)),
        radio:rows.reduce((sum,row)=>sum+Number(row.radio||0),0),
        record:rows.reduce((sum,row)=>sum+Number(row.record||0),0)});
    }
    return groups;
  }
  function drawTrend(parent, series) {
    if (!series.some(d=>d.radio||d.record)) return;
    parent.append(elem('h3','Динамика прослушиваний'));
    const legend=elem('p',null,'report-legend');
    legend.append(elem('span','Радио','key-radio'),elem('span','Пластинка','key-record'));
    parent.append(legend);
    const max=Math.max(1,...series.flatMap(d=>[d.radio,d.record]));
    const grid=elem('div',null,'report-trend');
    for(const item of series){
      const group=elem('div',null,'report-bars');
      const bars=elem('div',null,'report-bar-pair');
      for(const key of ['radio','record']){
        const value=item[key];
        const meter=document.createElementNS('http://www.w3.org/2000/svg','svg');
        meter.setAttribute('viewBox','0 0 12 100');
        meter.setAttribute('preserveAspectRatio','none');
        meter.setAttribute('aria-hidden','true');
        const rect=document.createElementNS('http://www.w3.org/2000/svg','rect');
        const height=100*value/max;
        for(const [attr,v] of Object.entries({x:0,width:12,height,y:100-height,fill:key==='radio'?'#e6c383':'#c37e8e'})) rect.setAttribute(attr,v);
        meter.append(rect);bars.append(meter);
      }
      group.setAttribute('aria-label',item.label+' · радио '+item.radio+', пластинка '+item.record);
      group.title=group.getAttribute('aria-label');
      group.append(bars,elem('span',item.label));grid.append(group);
    }
    parent.append(grid);
  }
  function metrikaNote(m) {
    if (!m?.available) return m?.message || 'Данные Метрики для периода недоступны.';
    const notes = [];
    if (m.sampled) notes.push('Выборка ' + (m.sampleShare == null ? '' : number.format(100*m.sampleShare)+'%') + '.');
    if (m.dataLagSeconds != null) notes.push('Задержка данных ' + formatDuration(m.dataLagSeconds) + '.');
    return notes.join(' ');
  }
  function drawContent(parent, report) {
    parent.replaceChildren();
    const {totals, daily, tracks, metrika} = report;
    parent.append(elem('h3','Аудитория сайта'));
    addTiles(parent,allMetrics,totals);
    parent.append(elem('p',listeningNote,'hint'));
    drawTrend(parent,audioTrend(daily));
    parent.append(elem('h3','Яндекс.Метрика'));
    if (metrika?.available) addTiles(parent,yaMetrics,metrika,true);
    const note = metrikaNote(metrika);
    if (note) parent.append(elem('p',note,'hint'));
    parent.append(elem('p','Сайт и Метрика измеряют аудиторию отдельно. Уникальные посетители и слушатели рассчитаны за выбранный период.','hint'));
    parent.append(elem('h3','Записи на пластинке'));
    if(tracks.length) table(parent,['Запись','Запуски','Слушатели'],tracks.map(t=>[t.title,count(t.plays),count(t.listeners)]),'Прослушивания записей');
    else parent.append(elem('p','За период ещё нет запусков записей.','hint'));
    const detail=elem('details');
    detail.append(elem('summary','Статистика по дням'));
    const yaDays = new Map((metrika?.daily || []).map(row=>[row.date,row]));
    const dates=[...new Set([...daily.map(row=>row.day),...yaDays.keys()])].sort();
    const siteDays=new Map(daily.map(row=>[row.day,row]));
    const columnNames = ['Дата',...allMetrics.map(m=>m[1])];
    if (metrika?.available) columnNames.push(...yaMetrics.map(m=>'Метрика · '+m[1]));
    const rows=dates.map(day=>{
      const row = [dateText(day), ...allMetrics.map(([key])=>displayMetric(key,siteDays.get(day)?.[key]))];
      if (metrika?.available) row.push(...yaMetrics.map(([key])=>count(yaDays.get(day)?.[key])));
      return row;
    });
    table(detail,columnNames,rows,'Статистика по дням');
    parent.append(detail);
  }

  function csv(report, period) {
    const rows=[['Период с','Период по','Источник','Разрез','Дата / запись','Показатель','Значение']];
    function add(source, level, rowKey, label, value) {
      rows.push([period.from,period.to,source,level,rowKey,label,value]);
    }
    const addMetrics=(source,level,key,data,fields) => fields.forEach(([name,title])=>add(source,level,key,title,data[name]??''));
    const csvMetrics=[...metrics,['listeners','Уникальные слушатели'],['radioSeconds','Время радио, сек.'],['recordSeconds','Время пластинки, сек.']];
    addMetrics('Сайт','Период','',report.totals,csvMetrics);
    report.daily.forEach(row=>addMetrics('Сайт','День',row.day,row,csvMetrics));
    report.tracks.forEach(row=>addMetrics('Пластинка','Запись',row.title,row,[['plays','Запуски'],['listeners','Слушатели']]));
    const m=report.metrika;
    if(m?.available) {
      addMetrics('Метрика','Период','',m,yaMetrics);
      (m.daily || []).forEach(row=>addMetrics('Метрика','День',row.date,row,yaMetrics));
      addMetrics('Метрика','Качество','',m,[['sampled','Применена выборка'],['sampleShare','Доля выборки'],['dataLagSeconds','Задержка, сек.']]);
    } else add('Метрика','Статус','','Доступность',metrikaNote(m));
    const cell=value=>{
      let text=String(value ?? '');
      if (/^\s*[=+@-]|^[\t\r\n]/.test(text)) text="'"+text;
      return '"'+text.replace(/"/g,'""')+'"';
    };
    return '\ufeff'+rows.map(row=>row.map(cell).join(';')).join('\r\n');
  }

  // A ZIP with stored UTF-8 XML parts; even a year of daily rows is small.
  const crcTable = Uint32Array.from({length:256},(_,n)=>{
    for(let i=0;i<8;i++) n=(n&1)?0xedb88320^(n>>>1):n>>>1;
    return n>>>0;
  });
  function zip(files) {
    const local=[],central=[];
    let offset=0,centralBytes=0;
    for(const [path,xml] of Object.entries(files)) {
      const name=encoder.encode(path), data=encoder.encode(xml);
      let crc=0xffffffff;
      for(const byte of data) crc=crcTable[(crc^byte)&255]^(crc>>>8);
      crc=(crc^0xffffffff)>>>0;
      const chunk=new Uint8Array(30+name.length),l=new DataView(chunk.buffer);
      l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(12,33,true);
      l.setUint32(14,crc,true);l.setUint32(18,data.length,true);l.setUint32(22,data.length,true);
      l.setUint16(26,name.length,true);chunk.set(name,30);
      local.push(chunk,data);
      const dir=new Uint8Array(46+name.length),d=new DataView(dir.buffer);
      d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(14,33,true);
      d.setUint32(16,crc,true);d.setUint32(20,data.length,true);d.setUint32(24,data.length,true);
      d.setUint16(28,name.length,true);d.setUint32(42,offset,true);dir.set(name,46);
      central.push(dir);centralBytes+=dir.length;offset+=chunk.length+data.length;
    }
    const end=new Uint8Array(22),e=new DataView(end.buffer);
    e.setUint32(0,0x06054b50,true);e.setUint16(8,central.length,true);e.setUint16(10,central.length,true);
    e.setUint32(12,centralBytes,true);e.setUint32(16,offset,true);
    return new Blob([...local,...central,end],{type:'application/vnd.openxmlformats-officedocument.presentationml.presentation'});
  }

  const xmlHead='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const off='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const relNS='http://schemas.openxmlformats.org/package/2006/relationships';
  const draw='http://schemas.openxmlformats.org/drawingml/2006/main';
  const present='http://schemas.openxmlformats.org/presentationml/2006/main';
  const ns=' xmlns:a="'+draw+'" xmlns:r="'+off+'" xmlns:p="'+present+'"';
  const skeleton='<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';
  const inheritColors='<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>';
  const rels=entries=>xmlHead+'<Relationships xmlns="'+relNS+'">'+entries.map(([id,type,path])=>'<Relationship Id="rId'+id+'" Type="'+off+'/'+type+'" Target="'+path+'"/>').join('')+'</Relationships>';
  const emu=n=>Math.round(914400*n);
  const fill=c=>'<a:solidFill><a:srgbClr val="'+c+'"/></a:solidFill>';
  const paper='FBEDDA',gold='E5C48A';

  function slide(title,period) {
    const parts=[];
    let nextId=2;
    function box(x,y,w,h,background,text,size=18,color=paper,bold=false,font='Aptos'){
      const id=nextId++;
      const lines=String(text??'').split('\n');
      const paras=lines.map(line=>'<a:p><a:r><a:rPr lang="ru-RU" sz="'+Math.round(size*100)+'" b="'+Number(bold)+'">'+fill(color)+'<a:latin typeface="'+font+'"/></a:rPr><a:t>'+esc(line)+'</a:t></a:r></a:p>').join('');
      parts.push('<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="Объект '+id+'"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="'+emu(x)+'" y="'+emu(y)+'"/><a:ext cx="'+emu(w)+'" cy="'+emu(h)+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>'+(background?fill(background):'<a:noFill/>')+'<a:ln><a:noFill/></a:ln></p:spPr>'+(text==null?'':'<p:txBody><a:bodyPr lIns="0" rIns="0" tIns="0" bIns="0" wrap="square"><a:normAutofit/></a:bodyPr><a:lstStyle/>'+paras+'</p:txBody>')+'</p:sp>');
    }
    box(.55,.32,11,.3,null,'ЛИКАРД FM  /  '+rangeText(period.from,period.to),14,gold);
    box(.55,.92,12.25,.82,null,title,37,paper,true,'Georgia');
    box(.55,1.84,12.22,.022,'846A47',null);
    box(.55,7.1,12,.23,null,'Мегаполис Медиа    ·    Волшебные моменты',12,gold);
    return {box, xml:()=>xmlHead+'<p:sld'+ns+'><p:cSld><p:bg><p:bgPr>'+fill('24171E')+'<a:effectLst/></p:bgPr></p:bg><p:spTree>'+skeleton+parts.join('')+'</p:spTree></p:cSld>'+inheritColors+'</p:sld>'};
  }

  function slidesFor(report,period) {
    const result=[];
    const first=slide('Аудитория и эфир',period);
    const kpi=(s,x,y,w,h,n,label)=>{
      s.box(x,y,w,h,'38252D',null);
      s.box(x+.18,y+.14,w-.36,.58,null,count(n),32,gold,true);
      s.box(x+.18,y+.83,w-.36,.57,null,label,16);
    };
    [...metrics,listeningMetrics[0]].forEach(([key,label],i)=>{kpi(first,.55+(i%4)*3.09,2.19+Math.floor(i/4)*1.8,2.91,1.6,report.totals[key],label);});
    first.box(.55,6.16,12.1,.67,null,'Уникальные посетители и слушатели рассчитаны за весь период. Запуски включают повторные прослушивания.',16);
    result.push(first);
    const listening=slide('Время прослушивания',period);
    for(const [i,[key,title]] of listeningMetrics.slice(1).entries()) {
      const x=.55+i*6.15;
      listening.box(x,2.4,5.9,1.84,'38252D',null);
      listening.box(x+.24,2.57,5.42,.7,null,minutes(report.totals[key]),38,gold,true);
      listening.box(x+.24,3.48,5.42,.48,null,title,21);
    }
    listening.box(.55,4.75,12,1.45,null,listeningNote,20);
    result.push(listening);
    const series=audioTrend(report.daily);
    if(series.some(d=>d.radio||d.record)){
      const s=slide('Динамика прослушиваний',period);
      const max=Math.max(1,...series.flatMap(d=>[d.radio,d.record]));
      const step=12 / series.length, bar=Math.min(.45,step*.32);
      s.box(.65,2.17,.18,.18,gold,null);s.box(.93,2.1,2.25,.4,null,'Радио',16);
      s.box(3.12,2.17,.18,.18,'C37E8E',null);s.box(3.4,2.1,3.4,.4,null,'Пластинка',16);
      for(const [i,item] of series.entries()){
        const center=.65+(i+.5)*step;
        for(const [k,offset,color] of [['radio',-bar-.035,gold],['record',.035,'C37E8E']]){
          const val=item[k],h=2.7*val/max,x=center+offset;
          if(h>0)s.box(x,5.95-h,bar,h,color,null);
          s.box(x-.06,5.54-h,bar+.16,.32,null,count(val),12);
        }
        s.box(center-step*.40,6.12,step*.85,.6,null,item.label,13);
      }
      s.box(.55,5.95,12.2,.015,'846A47',null);
      result.push(s);
    }
    const m=report.metrika, y=slide('Яндекс.Метрика',period);
    if(m?.available) {
      yaMetrics.forEach(([k,label],i)=>kpi(y,.55+i*4.12,2.35,3.92,1.7,m[k],label));
      y.box(.55,4.67,12,1.4,null,'Показатели счётчика рассчитаны отдельно от событий сайта. '+metrikaNote(m),20);
    } else y.box(.55,2.45,12,2,null,metrikaNote(m),24);
    result.push(y);

    function dataSlides(title,columns,rows,perPage=9) {
      for(let i=0;i<Math.max(rows.length,1);i+=perPage){
        const s=slide(title,period);
        if(!rows.length){s.box(.55,2.3,12,1,null,'За выбранный период данных нет.',20);result.push(s);break;}
        const widths=columns.map(c=>c[1]), height=4.35/perPage;
        function line(values,top,header=false){
          let x=.55;
          values.forEach((value,j)=>{
            s.box(x,top,widths[j]-.06,header?.59:height-.02,header?'534032':null,value,header?13:15,header?gold:paper,header);
            x+=widths[j];
          });
        }
        line(columns.map(col=>col[0]),2.1,true);
        rows.slice(i,i+perPage).forEach((row,idx)=>line(row,2.93+idx*height));
        result.push(s);
      }
    }
    dataSlides('Записи на пластинке',[['Запись',8],['Запуски',2],['Слушатели',2.25]],
      report.tracks.map(t=>[t.title,count(t.plays),count(t.listeners)]),7);
    const dailyCols=[['Дата',1.55],['Посетители',1.48],['Посещения',1.48],['Запуски радио',1.45],['Слушатели радио',1.5],['Запуски пластинки',1.78],['Слушатели пластинки',1.75],['Чат',1.15]];
    dataSlides('Сайт по дням',dailyCols,report.daily.map(d=>[dateText(d.day),...metrics.map(([k])=>count(d[k]))]));
    dataSlides('Прослушивание по дням',[['Дата',2.5],['Уникальные слушатели',3.2],['Радио, мин',3],['Пластинка, мин',3.55]],
      report.daily.map(d=>[dateText(d.day),...listeningMetrics.map(([k])=>displayMetric(k,d[k]))]));
    if(m?.available) dataSlides('Метрика по дням',[['Дата',3.35],['Посетители',3],['Визиты',3],['Просмотры',2.9]],(m.daily||[]).map(d=>[dateText(d.date),...yaMetrics.map(([k])=>count(d[k]))]));
    return result;
  }

  function presentation(report,period) {
    const slides=slidesFor(report,period),files={};
    const mime='application/vnd.openxmlformats-officedocument.presentationml.';
    const overrides=[['ppt/presentation.xml',mime+'presentation.main+xml'],['ppt/slideMasters/slideMaster1.xml',mime+'slideMaster+xml'],['ppt/slideLayouts/slideLayout1.xml',mime+'slideLayout+xml'],['ppt/theme/theme1.xml','application/vnd.openxmlformats-officedocument.theme+xml']];
    slides.forEach((s,i)=>{
      const path='ppt/slides/slide'+(i+1)+'.xml';
      overrides.push([path,mime+'slide+xml']);files[path]=s.xml();
      files['ppt/slides/_rels/slide'+(i+1)+'.xml.rels']=rels([[1,'slideLayout','../slideLayouts/slideLayout1.xml']]);
    });
    files['[Content_Types].xml']=xmlHead+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+overrides.map(([path,type])=>'<Override PartName="/'+path+'" ContentType="'+type+'"/>').join('')+'</Types>';
    files['_rels/.rels']=rels([[1,'officeDocument','ppt/presentation.xml']]);
    files['ppt/presentation.xml']=xmlHead+'<p:presentation'+ns+'><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>'+slides.map((_,i)=>'<p:sldId id="'+(256+i)+'" r:id="rId'+(2+i)+'"/>').join('')+'</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>';
    files['ppt/_rels/presentation.xml.rels']=rels([[1,'slideMaster','slideMasters/slideMaster1.xml'],...slides.map((_,i)=>[i+2,'slide','slides/slide'+(i+1)+'.xml'])]);
    const empty='<p:cSld><p:spTree>'+skeleton+'</p:spTree></p:cSld>';
    files['ppt/slideMasters/slideMaster1.xml']=xmlHead+'<p:sldMaster'+ns+'>'+empty+'<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>';
    files['ppt/slideMasters/_rels/slideMaster1.xml.rels']=rels([[1,'slideLayout','../slideLayouts/slideLayout1.xml'],[2,'theme','../theme/theme1.xml']]);
    files['ppt/slideLayouts/slideLayout1.xml']=xmlHead+'<p:sldLayout'+ns+' type="blank">'+empty+inheritColors+'</p:sldLayout>';
    files['ppt/slideLayouts/_rels/slideLayout1.xml.rels']=rels([[1,'slideMaster','../slideMasters/slideMaster1.xml']]);
    const colors={dk1:'24171E',lt1:'FBEDDA',dk2:'38252D',lt2:'ECD7C2',accent1:'E5C48A',accent2:'A35258',accent3:'89A097',accent4:'76638C',accent5:'AB784C',accent6:'6D8495',hlink:'4345B7',folHlink:'855198'};
    const font=face=>'<a:latin typeface="'+face+'"/><a:ea typeface=""/><a:cs typeface=""/>';
    const ph='<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>';
    files['ppt/theme/theme1.xml']=xmlHead+'<a:theme xmlns:a="'+draw+'" name="ЛИКАРД FM"><a:themeElements><a:clrScheme name="Театр">'+Object.entries(colors).map(([key,val])=>'<a:'+key+'><a:srgbClr val="'+val+'"/></a:'+key+'>').join('')+'</a:clrScheme><a:fontScheme name="Театр"><a:majorFont>'+font('Georgia')+'</a:majorFont><a:minorFont>'+font('Aptos')+'</a:minorFont></a:fontScheme><a:fmtScheme name="Театр"><a:fillStyleLst>'+ph.repeat(3)+'</a:fillStyleLst><a:lnStyleLst>'+('<a:ln w="12700">'+ph+'<a:prstDash val="solid"/></a:ln>').repeat(3)+'</a:lnStyleLst><a:effectStyleLst>'+('<a:effectStyle><a:effectLst/></a:effectStyle>').repeat(3)+'</a:effectStyleLst><a:bgFillStyleLst>'+ph.repeat(3)+'</a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>';
    return zip(files);
  }

  function save(blob, filename) {
    const url=URL.createObjectURL(blob),a=elem('a');
    a.href=url;a.download=filename;
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),15000);
  }

  window.mountReports = (container, request) => {
    const form=elem('form',null,'report-filter');
    const from=elem('input'),to=elem('input');
    from.type=to.type='date';from.required=to.required=true;
    from.min=to.min='2020-01-01';from.max=to.max=today();
    from.value=shift(today(),-6);to.value=today();
    const left=elem('label','С даты'),right=elem('label','По дату');
    left.append(from);right.append(to);
    const submit=elem('button','Показать');submit.type='submit';
    form.append(left,right,submit);
    const status=elem('p',null,'hint');status.setAttribute('role','status');
    const content=elem('div',null,'report-body');
    const exports=elem('div',null,'report-downloads');
    const exportButtons={};
    for(const [key,title] of [['pptx','Скачать презентацию'],['csv','CSV для Excel'],['json','Полные данные JSON']]) {
      const button=elem('button',title,key==='pptx'?'':'ghost');
      button.type='button';button.disabled=true;exports.append(button);exportButtons[key]=button;
    }
    container.replaceChildren(elem('h2','Сводный отчёт'),form,status,exports,content);
    let revision=0,snapshot=null;
    function invalidate() {
      revision++;snapshot=null;
      for(const button of Object.values(exportButtons)) button.disabled=true;
      content.replaceChildren();
      submit.disabled=false;status.textContent='Нажмите «Показать», чтобы обновить отчёт.';
    }
    async function refresh() {
      const current=++revision;
      const period={from:from.value,to:to.value};
      const days=periodDays(period.from,period.to);
      if(!form.reportValidity() || !Number.isInteger(days)||days<1||days>366) {
        status.textContent='Выберите период от 1 до 366 дней.';return;
      }
      snapshot=null;Object.values(exportButtons).forEach(b=>b.disabled=true);
      submit.disabled=true;content.replaceChildren();status.textContent='Собираем статистику…';
      try {
        const report=await request({action:'report',...period});
        if(current!==revision)return;
        drawContent(content,report);
        snapshot={period,report};
        status.textContent='Период '+rangeText(period.from,period.to)+' · московское время';
        Object.values(exportButtons).forEach(b=>b.disabled=false);
      } catch(error) {
        if(current===revision)status.textContent=error.message||'Не удалось загрузить отчёт. Повторите попытку.';
      } finally {if(current===revision) submit.disabled=false;}
    }
    form.oninput=invalidate;
    form.onsubmit=event=>{event.preventDefault();refresh();};
    for(const [format,button] of Object.entries(exportButtons))button.onclick=()=>{
      if(!snapshot)return;
      const {report,period}=snapshot;
      try {
        const file=format==='pptx'?presentation(report,period):format==='csv'?new Blob([csv(report,period)],{type:'text/csv;charset=utf-8'}):new Blob([JSON.stringify({...period,...report},null,2)],{type:'application/json;charset=utf-8'});
        save(file,'LIKARD-FM_'+period.from+'_'+period.to+'.'+format);
      } catch(error) {status.textContent='Не удалось подготовить файл. '+error.message;}
    };
    refresh();
    return {refresh,destroy(){revision++;snapshot=null;container.replaceChildren();}};
  };
})();
