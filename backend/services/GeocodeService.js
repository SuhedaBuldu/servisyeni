class GeocodeService {
  async searchAddress(address) {
    if (!address || address.trim().length < 5) {
      const error = new Error('Adres en az 5 karakter olmalidir');
      error.statusCode = 400;
      throw error;
    }

    const queries = this.buildAddressQueries(address);
    const allResults = [];

    for (const query of queries) {
      const results = await this.searchSingleQuery(query);

      allResults.push(...results);

      if (results.length) {
        break;
      }
    }

    return this.uniqueResults(allResults);
  }

  buildAddressQueries(address) {
    const cleaned = address
      .replace(/\s+/g, ' ')
      .replace(/\b(no|no\.|numara|daire|kat)\s*:?\s*\d+[a-zA-Z]?/gi, '')
      .replace(/\s+,/g, ',')
      .trim();
    const withoutDoorNumbers = cleaned
      .replace(/\b\d+\/?\d*[a-zA-Z]?\b/g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s+,/g, ',')
      .trim();
    const variants = [
      address,
      `${address}, Istanbul, Turkiye`,
      `${address}, İstanbul, Türkiye`,
      cleaned,
      `${cleaned}, Istanbul, Turkiye`,
      withoutDoorNumbers,
      `${withoutDoorNumbers}, Istanbul, Turkiye`
    ].filter(Boolean);

    return [...new Set(variants)];
  }

  async searchSingleQuery(query) {
    const params = new URLSearchParams({
      q: query,
      format: 'jsonv2',
      limit: '5',
      addressdetails: '1',
      countrycodes: 'tr',
      'accept-language': 'tr',
      viewbox: '28.45,41.35,29.65,40.75',
      bounded: '0'
    });

    const response = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
      headers: {
        'User-Agent': 'servis-rota-projesi/1.0'
      }
    });

    if (!response.ok) {
      const error = new Error('Adres servisine ulasilamadi');
      error.statusCode = 502;
      throw error;
    }

    const results = await response.json();

    return results.map((result) => ({
      label: result.display_name,
      latitude: Number(result.lat),
      longitude: Number(result.lon),
      type: result.type,
      importance: result.importance
    }));
  }

  uniqueResults(results) {
    const seen = new Set();

    return results.filter((result) => {
      const key = `${result.latitude}:${result.longitude}`;

      if (seen.has(key)) {
        return false;
      }

      seen.add(key);
      return true;
    });
  }
}

module.exports = new GeocodeService();
