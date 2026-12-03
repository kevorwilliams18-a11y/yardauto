const listingURL=id=>location.origin+location.pathname+'?vehicle='+id
let direct=new URLSearchParams(location.search).get('vehicle')
if(/^YA\d+$/.test(direct||'')&&!location.hash)history.replaceState(null,'',location.pathname+'#'+direct)
let canon=document.createElement('link');canon.rel='canonical';document.head.append(canon)
function canonical(){let id=location.hash.slice(1);canon.href=/^YA\d+$/.test(id)?listingURL(id):location.origin+location.pathname}
canonical();addEventListener('hashchange',canonical)
