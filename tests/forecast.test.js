import test from 'node:test';
import assert from 'node:assert/strict';
import {directionLabel, formatHeight, buildForecastUrls, nearestForecastRow} from '../src/forecast.js';

test('directionLabel maps compass sectors and handles missing values',()=>{
  assert.equal(directionLabel(0),'N'); assert.equal(directionLabel(22),'N'); assert.equal(directionLabel(23),'NE'); assert.equal(directionLabel(45),'NE'); assert.equal(directionLabel(180),'S'); assert.equal(directionLabel(270),'W'); assert.equal(directionLabel(null),'—');
});
test('formatHeight returns one decimal and placeholder',()=>{
  assert.equal(formatHeight(1.26),'1.3 m'); assert.equal(formatHeight(null),'—');
});
test('buildForecastUrls uses coordinates and requests hourly marine + wind variables',()=>{
  const urls=buildForecastUrls({lat:39.7,lon:2.6});
  assert.match(urls.marine,/latitude=39\.7/); assert.match(urls.marine,/swell_wave_height/); assert.match(urls.weather,/wind_direction_10m/);
});
test('nearestForecastRow selects the closest timestamp',()=>{
  const rows=[{timestamp:100},{timestamp:300},{timestamp:500}];
  assert.equal(nearestForecastRow(rows,280).timestamp,300); assert.equal(nearestForecastRow([],280),null);
});

import {fetchNearbySocibSnapshots} from '../src/cameras.js';
test('SOCIB camera adapter returns nearby station image previews', async()=>{
  const fetcher=async url=>({ok:true,json:async()=>url.includes('list-beaches')?[
    {code:'pal',name:'Playa de Palma',lat:39.52,lon:2.72},
    {code:'clm',name:'Cala Millor',lat:39.6,lon:3.38},
    {code:'far',name:'Far away',lat:40.8,lon:5.0}
  ]:[{title:'Latest beach view',image:'https://example.test/beach.jpg'}]});
  const images=await fetchNearbySocibSnapshots({lat:39.52,lon:2.72},fetcher);
  assert.equal(images.length,1);
  assert.equal(images[0].beach,'Playa de Palma');
  assert.equal(images[0].image,'https://example.test/beach.jpg');
});