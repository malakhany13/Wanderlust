document.getElementById("global-country").addEventListener("change", getHolidays);
document.getElementById("global-year").addEventListener("change", getHolidays);
//show countries function
  function populateCountries() {
    const select = document.getElementById('global-country');
    if (!select) return;
    fetch('https://date.nager.at/api/v3/AvailableCountries')
      .then(response => response.json())
      .then(countries => {
     
        select.length = 1;
        countries.forEach(country => {
          const option = document.createElement('option');
          option.value = country.countryCode;
          option.textContent = country.name;
          select.appendChild(option);
        });
      })
      .catch(() => {
  
      });
  }
  
  
  function getFirstValue(obj) {
    if (!obj) return '';
    const keys = Object.keys(obj);
    return keys.length ? obj[keys[0]] : '';
  }
  

  function updateSelectedDestination(country) {
    const flagImg = document.getElementById('selected-country-flag');
    const nameSpan = document.getElementById('selected-country-name');

    const citySpan = document.getElementById('selected-city-name');
    flagImg.src = country.flags && country.flags.png ? country.flags.png.replace('/w320/', '/w80/') : '';
    flagImg.alt = country.name.common;
    nameSpan.textContent = country.name.common;
    citySpan.textContent = '';
  }
  

  function updateCountryInfo(country) {
    const infoDiv = document.getElementById('dashboard-country-info');
    if (!infoDiv) return;

    const borders = (country.borders || []).map(code =>
      `<span class="extra-tag border-tag">${code}</span>`
    ).join('');
  
    const languages = country.languages
    ? Object.values(country.languages).map(lang =>
          `<span class="extra-tag">${lang}</span>`
        ).join('')
      : '';
 
    const currencies = country.currencies
      ? Object.entries(country.currencies).map(([code, cur]) =>
          `<span class="extra-tag">${cur.name} (${code} ${cur.symbol || ''})</span>`
        ).join('')
      : '';

    const region = country.region || '';
    const subregion = country.subregion ? ` ${country.subregion}` : '';

    const callingCode = country.idd && country.idd.root
      ? country.idd.root + (country.idd.suffixes ? country.idd.suffixes[0] : '')
      : '';

    const drivingSide = country.car && country.car.side
      ? country.car.side.charAt(0).toUpperCase() + country.car.side.slice(1)
      : '';

    const weekStart = country.startOfWeek
      ? country.startOfWeek.charAt(0).toUpperCase() + country.startOfWeek.slice(1)
      : '';
    //  Google Maps link
    const mapsLink = country.maps && country.maps.googleMaps ? country.maps.googleMaps : '#';
  
    infoDiv.innerHTML = `
      <div class="dashboard-country-header">
        <img src="${country.flags && country.flags.png }"" class="dashboard-country-flag">
        <div class="dashboard-country-title">
          <h3>${country.name.common}</h3>
          <p class="official-name">${country.name.official || ''}</p>
          <span class="region"><i class="fa-solid fa-location-dot"></i> ${region} ${subregion}</span>
        </div>
      </div>
      <div class="dashboard-local-time">
        <div class="local-time-display">
          <i class="fa-solid fa-clock"></i>
          <span class="local-time-value" id="country-local-time"></span>
          <span class="local-time-zone">${country.timezones && country.timezones[0] ? country.timezones[0] : ''}</span>
        </div>
      </div>
      <div class="dashboard-country-grid">
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-building-columns"></i>
          <span class="label">Capital</span>
          <span class="value">${country.capital && country.capital[0] ? country.capital[0] : ''}</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-users"></i>
          <span class="label">Population</span>
          <span class="value">${country.population}</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-ruler-combined"></i>
          <span class="label">Area</span>
          <span class="value">${country.area} km²</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-globe"></i>
          <span class="label">Continent</span>
          <span class="value">${country.continents && country.continents[0] ? country.continents[0] : ''}</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-phone"></i>
          <span class="label">Calling Code</span>
          <span class="value">${callingCode}</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-car"></i>
          <span class="label">Driving Side</span>
          <span class="value">${drivingSide}</span>
        </div>
        <div class="dashboard-country-detail">
          <i class="fa-solid fa-calendar-week"></i>
          <span class="label">Week Starts</span>
          <span class="value">${weekStart}</span>
        </div>
      </div>
      <div class="dashboard-country-extras">
        <div class="dashboard-country-extra">
          <h4><i class="fa-solid fa-coins"></i> Currency</h4>
          <div class="extra-tags">${currencies}</div>
        </div>
        <div class="dashboard-country-extra">
          <h4><i class="fa-solid fa-language"></i> Languages</h4>
          <div class="extra-tags">${languages}</div>
        </div>
        <div class="dashboard-country-extra">
          <h4><i class="fa-solid fa-map-location-dot"></i> Neighbors</h4>
          <div class="extra-tags">${borders}</div>
        </div>
      </div>
      <div class="dashboard-country-actions">
        <a href="${mapsLink}" target="_blank" class="btn-map-link">
          <i class="fa-solid fa-map"></i> View on Google Maps
        </a>
      </div>
    `;

    setCountryLocalTime(country);
  }
  

  function setCountryLocalTime(country) {
    const timeSpan = document.getElementById('country-local-time');
    if (!timeSpan) return;
    let tz = country.timezones && country.timezones[0] ? country.timezones[0] : 'UTC';
    try {
      const now = new Date();

      let options = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true, timeZone: tz };
      let timeStr = now.toLocaleTimeString([], options);
      timeSpan.textContent = timeStr;
    } catch {
      timeSpan.textContent = '';
    }
  }
  
  // Handle Explore button click
  function handleExploreClick() {
    const select = document.getElementById('global-country');
    const countryCode = select.value;
    if (!countryCode) return;
  
    fetch(`https://restcountries.com/v3.1/alpha/${countryCode}`)
  
    .then(function(res) {
      return res.json();
    })
    .then(function(data) {
      if (!Array.isArray(data) || !data[0]) return;
      var country = data[0];
      updateSelectedDestination(country);
      updateCountryInfo(country);
      
   
      document.getElementById('selected-destination').style.display = '';
      document.getElementById('dashboard-country-info-section').style.display = '';
    })
    .catch(function(err) {
      console.error('Error fetching country data:', err);
    });
  
  
  
  }
  //sidebar items 
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', e => {
      e.preventDefault(); 
  
      const view = item.dataset.view; 
      if (!view) return;
  
      document.querySelectorAll('.view').forEach(v => v.style.display = 'none');
      if (view === 'holidays') {
        document.getElementById('holidays-view').style.display = 'block';
  
  
        const select = document.getElementById('global-country');
        if (select && select.value) {
          const countryCode = select.value;
          const year = new Date().getFullYear(); 
          loadHolidays(countryCode, year);
        }
      } else {
     
        const viewId = `${view}-view`;
        const target = document.getElementById(viewId);
        if (target) target.style.display = 'block';
      }
  
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
  
  function handleClearSelection() {
  
    document.getElementById('global-country').value = '';
  
    document.getElementById('selected-destination').style.display = 'none';
    document.getElementById('dashboard-country-info-section').style.display = 'none';
  }
  
  
  document.addEventListener('DOMContentLoaded', () => {
    populateCountries();
  
    document.getElementById('selected-destination').style.display = 'none';
    document.getElementById('dashboard-country-info-section').style.display = 'none';
  
    document.getElementById('global-search-btn').addEventListener('click', handleExploreClick);
  
    document.getElementById('clear-selection-btn').addEventListener('click', handleClearSelection);
  });
  
 // holidays fetch function
 async function getHolidays() {
  const countrySelect = document.getElementById("global-country");
  const yearSelect = document.getElementById("global-year");

  const countryCode = countrySelect.value; 
  const year = yearSelect.value;          

  if (!countryCode || !year) return; 

  const response = await fetch(
    `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`
  );
  const holidays = await response.json();
  displayHolidays(holidays);
}


function displayHolidays(holidays) {
  const holidaysContainer = document.getElementById("holidays-content");
  holidaysContainer.innerHTML = "";

  if (!holidays.length) {
    holidaysContainer.innerHTML = "<p>No holidays found for this country.</p>";
    return;
  }

  let htmlMarkup = "";

  for (let i = 0; i < holidays.length; i++) {
    const holiday = holidays[i];
    const dateObj = new Date(holiday.date);
    const day = dateObj.getDate();
    const month = dateObj.toLocaleString("en-US", { month: "short" });
    const weekDay = dateObj.toLocaleString("en-US", { weekday: "long" });

    htmlMarkup += `
      <div class="holiday-card">
        <div class="holiday-card-header">
          <div class="holiday-date-box">
            <span class="day">${day}</span>
            <span class="month">${month}</span>
          </div>
          <button class="holiday-action-btn">
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>

        <h3>${holiday.localName}</h3>
        <p class="holiday-name">${holiday.name}</p>

        <div class="holiday-card-footer">
          <span class="holiday-day-badge">
            <i class="fa-regular fa-calendar"></i> ${weekDay}
          </span>
          <span class="holiday-type-badge">
            ${holiday.type || "Public"}
          </span>
        </div>
      </div>
    `;
  }

  holidaysContainer.innerHTML = htmlMarkup;
}

      //  weather fetch function
async function getWeatherDynamic() {
  const latitude = document.getElementById("weather-lat")?.value || 40.7128; // default NYC
  const longitude = document.getElementById("weather-lon")?.value || -74.006;

  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
  );

  const weatherData = await response.json();
  renderWeatherUI(weatherData);
}

function renderWeatherUI(data) {
  const currentWeather = data.current;
  const dailyForecast = data.daily;

  document.querySelector(".weather-time").textContent = new Date().toDateString();

  document.querySelector(".temp-value").textContent = Math.round(currentWeather.temperature_2m);

  document.querySelector(".weather-feels").textContent =
    `Feels like ${Math.round(currentWeather.apparent_temperature)}°C`;

  document.querySelector(".weather-condition").textContent =
    getWeatherDescription(currentWeather.weather_code);

  const tempRange = document.querySelectorAll(".weather-high-low span");
  tempRange[0].innerHTML =
    `<i class="fa-solid fa-arrow-up"></i> ${Math.round(dailyForecast.temperature_2m_max[0])}°`;
  tempRange[1].innerHTML =
    `<i class="fa-solid fa-arrow-down"></i> ${Math.round(dailyForecast.temperature_2m_min[0])}°`;

  const forecastContainer = document.querySelector(".forecast-list");
  forecastContainer.innerHTML = "";

  for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
    const forecastDate = new Date(dailyForecast.time[dayIndex]);

    forecastContainer.innerHTML += `
      <div class="forecast-day ${dayIndex === 0 ? "today" : ""}">
        <div class="forecast-day-name">
          <span class="day-label">
            ${dayIndex === 0 ? "Today" : forecastDate.toLocaleDateString("en-US", { weekday: "short" })}
          </span>
          <span class="day-date">
            ${forecastDate.getDate()} ${forecastDate.toLocaleString("en-US", { month: "short" })}
          </span>
        </div>

        <div class="forecast-icon">
          <i class="fa-solid ${getWeatherIconClass(dailyForecast.weather_code[dayIndex])}"></i>
        </div>

        <div class="forecast-temps">
          <span class="temp-max">${Math.round(dailyForecast.temperature_2m_max[dayIndex])}°</span>
          <span class="temp-min">${Math.round(dailyForecast.temperature_2m_min[dayIndex])}°</span>
        </div>
      </div>
    `;
  }
}


function getWeatherDescription(code) {
  if (code === 0) return "Clear sky";
  if (code <= 3) return "Partly cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 67) return "Rainy";
  if (code <= 77) return "Snow";
  return "Stormy";
}

function getWeatherIconClass(code) {
  if (code === 0) return "fa-sun";
  if (code <= 3) return "fa-cloud-sun";
  if (code <= 48) return "fa-smog";
  if (code <= 67) return "fa-cloud-rain";
  if (code <= 77) return "fa-snowflake";
  return "fa-bolt";
}

getWeatherDynamic();

document.getElementById("weather-lat")?.addEventListener("change", getWeatherDynamic);
document.getElementById("weather-lon")?.addEventListener("change", getWeatherDynamic);

  
      
  
  //long weekends fetch function
async function loadLongWeekendsDynamic() {
  const countrySelect = document.getElementById('global-country');
  const yearSelect = document.getElementById('global-year');

  const countryCode = countrySelect.value;
  const year = yearSelect.value;

  if (!countryCode || !year) {
    console.warn("Please select a country and a year.");
    return;
  }

  const lwContent = document.getElementById('lw-content');
 

  const response = await fetch(`https://date.nager.at/api/v3/LongWeekend/${year}/${countryCode}`);
  const weekends = await response.json();


  let htmlMarkup = '';

  weekends.forEach((lw, index) => {
    const start = new Date(lw.startDate);
    const end = new Date(lw.endDate);
    const numDays = lw.days;

    let daysVisual = '';
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      const dayNum = d.getDate();
      daysVisual += `<div class="lw-day ${isWeekend ? 'weekend' : ''}">
                      <span class="name">${dayName}</span>
                      <span class="num">${dayNum}</span>
                    </div>`;
    }

    const infoClass = lw.extraDay ? 'warning' : 'success';
    const infoText = lw.extraDay ? 'Requires taking a bridge day off' : 'No extra days off needed!';

    htmlMarkup += `
      <div class="lw-card">
        <div class="lw-card-header">
          <span class="lw-badge"><i class="fa-solid fa-calendar-days"></i> ${numDays} Days</span>
          <button class="holiday-action-btn"><i class="fa-regular fa-heart"></i></button>
        </div>
        <h3>Long Weekend #${index + 1}</h3>
        <div class="lw-dates">
          <i class="fa-regular fa-calendar"></i> 
          ${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - 
          ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}, ${year}
        </div>
        <div class="lw-info-box ${infoClass}">
          <i class="fa-solid ${infoClass === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i> 
          ${infoText}
        </div>
        <div class="lw-days-visual">
          ${daysVisual}
        </div>
      </div>
    `;
  });

  lwContent.innerHTML = htmlMarkup;
}


document.getElementById('global-country').addEventListener('change', loadLongWeekendsDynamic);
document.getElementById('global-year').addEventListener('change', loadLongWeekendsDynamic);


document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => {
    e.preventDefault();
    const view = item.dataset.view;
    if (view === 'long-weekends') {
      loadLongWeekendsDynamic();
    }
  });
});

  
  
  
  
  
 //  Sun Times fetch
async function getSunTimesDynamic(lat, lng, cityName, countryName) {
  const sunContent = document.getElementById('sun-times-content');
  if (!sunContent) return;

  sunContent.innerHTML = '<p>Loading sun times...</p>';

  const today = new Date();
  const dateISO = today.toISOString().split('T')[0];

  const res = await fetch(
    `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&date=${dateISO}&formatted=0`
  );
  const data = await res.json();
  const r = data.results;


  const formatTime = (iso) =>
    new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const sunrise = formatTime(r.sunrise);
  const sunset = formatTime(r.sunset);
  const dawn = formatTime(r.civil_twilight_begin);
  const dusk = formatTime(r.civil_twilight_end);
  const solarNoon = formatTime(r.solar_noon);


  const [h, m, s] = r.day_length.split(':').map(Number);
  const daylightMinutes = h * 60 + m;
  const percent = ((daylightMinutes / (24 * 60)) * 100).toFixed(1);

  const dateText = today.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
  const dayText = today.toLocaleDateString('en-US', { weekday: 'long' });

  sunContent.innerHTML = `
    <div class="sun-main-card">
      <div class="sun-main-header">
        <div class="sun-location">
          <h2><i class="fa-solid fa-location-dot"></i> ${cityName}</h2>
          <p>Sun times for your selected location</p>
        </div>
        <div class="sun-date-display">
          <div class="date">${dateText}</div>
          <div class="day">${dayText}</div>
        </div>
      </div>

      <div class="sun-times-grid">
        <div class="sun-time-card dawn">
          <div class="icon"><i class="fa-solid fa-moon"></i></div>
          <div class="label">Dawn</div>
          <div class="time">${dawn}</div>
          <div class="sub-label">Civil Twilight</div>
        </div>

        <div class="sun-time-card sunrise">
          <div class="icon"><i class="fa-solid fa-sun"></i></div>
          <div class="label">Sunrise</div>
          <div class="time">${sunrise}</div>
          <div class="sub-label">Golden Hour Start</div>
        </div>

        <div class="sun-time-card noon">
          <div class="icon"><i class="fa-solid fa-sun"></i></div>
          <div class="label">Solar Noon</div>
          <div class="time">${solarNoon}</div>
          <div class="sub-label">Sun at Highest</div>
        </div>

        <div class="sun-time-card sunset">
          <div class="icon"><i class="fa-solid fa-sun"></i></div>
          <div class="label">Sunset</div>
          <div class="time">${sunset}</div>
          <div class="sub-label">Golden Hour End</div>
        </div>

        <div class="sun-time-card dusk">
          <div class="icon"><i class="fa-solid fa-moon"></i></div>
          <div class="label">Dusk</div>
          <div class="time">${dusk}</div>
          <div class="sub-label">Civil Twilight</div>
        </div>

        <div class="sun-time-card daylight">
          <div class="icon"><i class="fa-solid fa-hourglass-half"></i></div>
          <div class="label">Day Length</div>
          <div class="time">${h}h ${m}m</div>
          <div class="sub-label">Total Daylight</div>
        </div>
      </div>

      <div class="day-length-card">
        <h3><i class="fa-solid fa-chart-pie"></i> Daylight Distribution</h3>
        <div class="day-progress">
          <div class="day-progress-bar">
            <div class="day-progress-fill" style="width:${percent}%"></div>
          </div>
        </div>
        <div class="day-length-stats">
          <div class="day-stat">
            <div class="value">${h}h ${m}m</div>
            <div class="label">Daylight</div>
          </div>
          <div class="day-stat">
            <div class="value">${percent}%</div>
            <div class="label">of 24 Hours</div>
          </div>
          <div class="day-stat">
            <div class="value">${24 - h}h ${60 - m}m</div>
            <div class="label">Darkness</div>
          </div>
        </div>
      </div>
  `;
}



  
  
  
  
  
  

  
  
  
  
  
  
  
  
  
  
  