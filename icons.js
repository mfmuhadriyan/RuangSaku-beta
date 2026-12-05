const shape = {
grid: ' <rect x= "3 " y= "3 " width= "7 " height= "7 " rx= "1.6 "/ > <rect x= "14 " y= "3 " width= "7 " height= "7 " rx= "1.6 "/ > <rect x= "3 " y= "14 " width= "7 " height= "7 " rx= "1.6 "/ > <rect x= "14 " y= "14 " width= "7 " height= "7 " rx= "1.6 "/ >',
exchange:
' <path d= "M3 7h16l-3.5-3.5M21 17H5l3.5 3.5M19 7l-3.5 3.5M5 17l3.5-3.5 "/ >',
pie: ' <path d= "M10 3.5a8.8 8.8 0 1 0 10.5 10.6H10z "/ > <path d= "M14 2.8v7.3h7.2A8.4 8.4 0 0 0 14 2.8Z "/ >',
wallet:
' <path d= "M3.5 7.5 16 3a1.5 1.5 0 0 1 2 1.4v3 "/ > <rect x= "3 " y= "7 " width= "18 " height= "13 " rx= "3 "/ > <path d= "M21 11.5h-4a2 2 0 0 0 0 4h4 "/ > <path d= "M17.5 13.5h.1 "/ >',
home: ' <path d= "m3 10 9-7 9 7M5 9v11h14V9M10 20v-6h4v6 "/ >',
plus: ' <path d= "M12 5v14M5 12h14 "/ >',
down: ' <path d= "M17.5 6.5 6.5 17.5M6.5 8v9.5H16 "/ >',
up: ' <path d= "M6.5 17.5 17.5 6.5M8 6.5h9.5V16 "/ >',
inbox:
' <path d= "M12 3v11m-4-4 4 4 4-4M4 13v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5 "/ >',
outbox:
' <path d= "M12 14V3m-4 4 4-4 4 4M4 13v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5 "/ >',
chevron: ' <path d= "m7 10 5 5 5-5 "/ >',
left: ' <path d= "m14 6-6 6 6 6 "/ >',
right: ' <path d= "m10 6 6 6-6 6 "/ >',
calendar:
' <rect x= "3.5 " y= "5 " width= "17 " height= "16 " rx= "3 "/ > <path d= "M7.5 3v4m9-4v4m-13 3h17M8 14h2m4 0h2 "/ >',
user: ' <circle cx= "12 " cy= "8 " r= "3.5 "/ > <path d= "M5 20v-2a6 6 0 0 1 6-5h2a6 6 0 0 1 6 5v2 "/ >',
database:
' <ellipse cx= "12 " cy= "5.5 " rx= "8 " ry= "3.5 "/ > <path d= "M4 5.5v13c0 4.6 16 4.6 16 0v-13M4 12c0 4.6 16 4.6 16 0 "/ >',
sliders:
' <path d= "M4 7h6m4 0h6M4 17h10m4 0h2 "/ > <circle cx= "12 " cy= "7 " r= "2 "/ > <circle cx= "16 " cy= "17 " r= "2 "/ >',
close: ' <path d= "m6 6 12 12M18 6 6 18 "/ >',
menu: ' <path d= "M3 6h18M3 12h18M3 18h18 "/ >',
arrow: ' <path d= "M4 12h16m-6-6 6 6-6 6 "/ >',
dot: ' <circle cx= "12 " cy= "12 " r= "2 "/ >',
briefcase:
' <rect x= "3 " y= "7 " width= "18 " height= "13 " rx= "2 "/ > <path d= "M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 11c6 4 12 4 18 0m-9 1v3 "/ >',
meal: ' <path d= "M4 3v5a3 3 0 0 0 6 0V3M7 3v18m12 0V3c-4 2-6 8-4 11h4 "/ >',
book: ' <path d= "m2 9 10-5 10 5-10 5-10-5Zm4 3v4c4 4 8 4 12 0v-4m4-3v7 "/ >',
bag: ' <path d= "M4 8h16l1 13H3L4 8Zm4 0V6a4 4 0 0 1 8 0v2 "/ >',
edit: ' <path d= "m4 16 11-11 4 4-11 11-5 1 1-5Zm9-9 4 4m-1-7 1-1a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3l-1 1 "/ >',
trash: ' <path d= "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7 "/ >',
search: ' <circle cx= "10.5 " cy= "10.5 " r= "6.5 "/ > <path d= "m16 16 5 5 "/ >',
info: ' <circle cx= "12 " cy= "12 " r= "9 "/ > <path d= "M12 11v6m0-10v.3 "/ >',
copy: ' <rect x= "8 " y= "8 " width= "12 " height= "14 " rx= "2 "/ > <path d= "M16 8V4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h3 "/ >',
sprout:
' <path d= "M12 21v-9M12 15C5 15 3 10 3 6c7 0 10 4 9 9Zm0-2c0-6 3-9 9-10 0 6-3 10-9 10Z "/ >',
list: ' <path d= "M8 6h12M8 12h12M8 18h12M3 6h.5M3 12h.5M3 18h.5 "/ >',
shield:
' <path d= "m12 2 8 3v6c0 5-4 8-8 11-4-3-8-6-8-11V5l8-3Z "/ > <path d= "m8.5 11.5 2.5 2.5 4.5-5 "/ >',
spreadsheet:
' <path d= "M4 4h12l4 4v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z "/ > <path d= "M16 4v4h4M7 12h10M7 16h10M7 8h4 "/ >',
document:
' <path d= "M4 4h10l6 6v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z "/ > <path d= "M14 4v6h6M8 14h8M8 18h5 "/ >',
};
export const icon = (name, size = 20) = >
' <svg aria-hidden= "true " width= "' +
size +
' " height= "' +
size +
' " viewBox= "0 0 24 24 " fill= "none " stroke= "currentColor " stroke-width= "1.7 " stroke-linecap= "round " stroke-linejoin= "round " >' +
(shape[name] ||  " ") +
" </svg > ";
