/* Noël, c'est pas à l'année : les décorations sortent le 1er décembre pis se rangent après les Rois (le 7 janvier). ?date=2027-02-01 dans l'adresse pour essayer. */
const forcee=(()=>{try{const d=new URLSearchParams(location.search).get('date');const t=d&&new Date(d+'T12:00:00');return t&&!isNaN(t)?t:null}catch(e){return null}})();
export const noel=(d=forcee||new Date())=>{const m=d.getMonth(),j=d.getDate();return m===11||m===0&&j<=7};
