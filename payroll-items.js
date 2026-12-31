const PayrollItems = Object.freeze({
 group:'المرتبات',
 items:Object.freeze([{value:'مرتب أساسي',en:'Base salary'},{value:'أوفر تايم',en:'Overtime'},{value:'حوافز',en:'Bonuses'},{value:'بدلات',en:'Allowances'}]),
 infer(text){
  const words=String(text||'').normalize('NFKC').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/[^\p{L}\p{N}]+/gu,' ');
  if(/(?:^| )(?:خصم|استقطاع|deduction)(?: |$)/u.test(words))return '';
  if(/(?:^| )(?:اوفر ?تايم|اضافي|الاضافي|overtime)(?: |$)/u.test(words))return 'أوفر تايم';
  if(/(?:^| )(?:حافز|حوافز|مكافاه|مكافات|bonus|bonuses)(?: |$)/u.test(words))return 'حوافز';
  if(/(?:^| )(?:بدل|بدلات|allowance|allowances)(?: |$)/u.test(words))return 'بدلات';
  return /(?:^| )(?:مرتب|مرتبات|راتب|رواتب|salary|payroll)(?: |$)/u.test(words)?'مرتب أساسي':'';
 }
});
