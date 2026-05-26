const axios = require('axios');
const xml2js = require('xml2js');

const OPENALEX_BASE_URL = 'https://api.openalex.org/works';

// Helper function to format OpenAlex response
function formatOpenAlexPaper(work) {
  const authors = (work.authorships || [])
    .map(authorship => authorship.author?.display_name)
    .filter(Boolean);
  let author = authors[0] || 'Unknown Author';
  if (authors.length > 1) author += ' et al.';

  let pdfUrl = null;
  if (work.open_access && work.open_access.is_oa && work.open_access.oa_url) {
    pdfUrl = work.open_access.oa_url;
  }
  
  if (!pdfUrl && work.ids && work.ids.arxiv) {
    const arxivId = work.ids.arxiv.split('arxiv.org/abs/')[1];
    if (arxivId) {
      pdfUrl = `https://arxiv.org/pdf/${arxivId}.pdf`;
    }
  }
  
  const keywords = work.concepts 
    ? work.concepts.slice(0, 3).map(c => c.display_name)
    : [];
    
  let abstract = 'No abstract available.';
  if (work.abstract_inverted_index) {
    abstract = reconstructAbstract(work.abstract_inverted_index);
  }

  const primaryLocation = work.primary_location || {};
  const source = primaryLocation.source || work.host_venue || {};
  const publisher =
    work.primary_location?.source?.host_organization_name ||
    work.host_venue?.publisher ||
    work.publisher ||
    'Unknown Publisher';
  const publicationDate = work.publication_date || (work.publication_year ? `${work.publication_year}` : null);
  const doi = work.doi ? work.doi.replace('https://doi.org/', '') : null;
  const externalLink = work.doi || work.primary_location?.landing_page_url || work.id;
  const openAlexId = work.id ? work.id.split('/').pop() : work.doi || work.title;

  return {
    id: openAlexId,
    openAlexId,
    title: work.title,
    author,
    authors,
    abstract,
    description: abstract,
    year: work.publication_year,
    publicationDate,
    publisher,
    venue: source.display_name || 'Unknown Venue',
    doi,
    citedByCount: work.cited_by_count || 0,
    type: work.type || 'article',
    category: keywords[0] || 'Research',
    keywords,
    externalLink,
    pdfUrl,
    sourceApi: 'OpenAlex'
  };
}

function reconstructAbstract(invertedIndex) {
  const words = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    for (const pos of positions) {
      words[pos] = word;
    }
  }
  return words.join(' ').substring(0, 800) + '...';
}

exports.getAllPapers = async (req, res) => {
  try {
    // 1. Fetch all-time top papers (for recommendations)
    const response = await axios.get(`${OPENALEX_BASE_URL}?sort=cited_by_count:desc&per-page=20`);
    
    // 2. Fetch actually 'trending' papers (published very recently with highest citations)
    const currentYear = new Date().getFullYear();
    const lastYear = currentYear - 1;
    const trendingRes = await axios.get(`${OPENALEX_BASE_URL}?filter=publication_year:${lastYear}-${currentYear}&sort=cited_by_count:desc&per-page=10`);
    
    let allPapers = response.data.results.map(formatOpenAlexPaper);
    let trendingPapers = trendingRes.data.results.map(work => {
       const paper = formatOpenAlexPaper(work);
       paper.trending = true;
       return paper;
    });
    
    // Combine and remove duplicates
    const combined = [...trendingPapers];
    allPapers.forEach(p => {
       if (!combined.find(c => c.id === p.id)) {
          combined.push(p);
       }
    });
    
    res.json(combined);
  } catch (error) {
    console.error('Error fetching papers:', error.message);
    res.status(500).json({ message: 'Error fetching papers' });
  }
};

exports.getPaperById = async (req, res) => {
  try {
    let { id } = req.params;
    
    let apiUrl = `${OPENALEX_BASE_URL}/${id}`;
    let isDoi = id.startsWith('10.');
    if (isDoi) {
        apiUrl = `${OPENALEX_BASE_URL}/https://doi.org/${id}`;
    } else if (!id.startsWith('W')) {
        if (id.match(/^\d{4}\.\d{4,5}$/)) {
            apiUrl = `${OPENALEX_BASE_URL}/arxiv:${id}`;
        }
    }
    
    let paper;
    try {
      const response = await axios.get(apiUrl);
      paper = formatOpenAlexPaper(response.data);
    } catch (openAlexErr) {
      if (isDoi) {
        try {
          const crossrefRes = await axios.get(`https://api.crossref.org/works/${id}`);
          const work = crossrefRes.data.message;
          paper = {
            id,
            openAlexId: null,
            title: work.title?.[0] || 'Unknown Title',
            author: work.author?.map(a => `${a.given} ${a.family}`).join(', ') || 'Unknown Author',
            authors: work.author?.map(a => `${a.given} ${a.family}`) || [],
            abstract: work.abstract || 'No abstract available.',
            description: work.abstract || 'No abstract available.',
            year: work.created?.['date-parts']?.[0]?.[0],
            publicationDate: work.created?.['date-time'],
            publisher: work.publisher || 'Unknown Publisher',
            venue: work['container-title']?.[0] || 'Unknown Venue',
            doi: id,
            citedByCount: work['is-referenced-by-count'] || 0,
            type: work.type || 'article',
            category: 'Research',
            keywords: [],
            externalLink: work.URL || `https://doi.org/${id}`,
            pdfUrl: work.link?.find(l => l['content-type'] === 'application/pdf')?.URL || null,
            sourceApi: 'Crossref'
          };
        } catch (crossrefErr) {
           throw new Error('Paper not found in OpenAlex or Crossref');
        }
      } else {
        throw openAlexErr;
      }
    }

    if (paper.doi) {
      try {
        const ssRes = await axios.get(`https://api.semanticscholar.org/graph/v1/paper/DOI:${paper.doi}?fields=citationCount`);
        if (ssRes.data && ssRes.data.citationCount !== undefined) {
          paper.semanticScholarCitationCount = ssRes.data.citationCount;
          paper.citedByCount = Math.max(paper.citedByCount, ssRes.data.citationCount);
        }
      } catch (err) {
        console.warn('Semantic Scholar citations failed:', err.message);
      }
    }
    
    res.json(paper);
  } catch (error) {
    console.error('Error fetching paper by ID:', error.message);
    res.status(500).json({ message: 'Error fetching paper' });
  }
};

exports.searchPapers = async (req, res) => {
  try {
    const { query, q, page = 1, perPage = 20, sort = 'relevance_score:desc', fromYear, toYear } = req.query;
    const searchTerm = (query || q || '').trim();
    const pageNumber = Math.max(parseInt(page, 10) || 1, 1);
    const pageSize = Math.min(Math.max(parseInt(perPage, 10) || 20, 1), 50);

    if (!searchTerm) {
      return res.status(400).json({ message: 'Search query is required. Use ?query=ai or ?q=ai.' });
    }

    const filters = [];
    if (fromYear) filters.push(`from_publication_date:${fromYear}-01-01`);
    if (toYear) filters.push(`to_publication_date:${toYear}-12-31`);

    const params = {
      search: searchTerm,
      page: pageNumber,
      'per-page': pageSize,
      sort
    };

    if (filters.length > 0) params.filter = filters.join(',');

    const response = await axios.get(OPENALEX_BASE_URL, { params });
    const papers = response.data.results.map(formatOpenAlexPaper);
    res.json({
      query: searchTerm,
      page: pageNumber,
      perPage: pageSize,
      total: response.data.meta?.count || papers.length,
      results: papers
    });
  } catch (error) {
    console.error('Error searching papers:', error.message);
    res.status(500).json({ message: 'Error searching papers' });
  }
};

exports.getRecommendations = async (req, res) => {
  try {
    const { id } = req.params;
    
    let paperRes;
    try {
      paperRes = await axios.get(`https://api.openalex.org/works/${id.startsWith('10.') ? 'https://doi.org/' + id : id}`);
    } catch (e) {
      return res.status(404).json({ message: 'Paper not found for recommendations' });
    }
    
    const doiUrl = paperRes.data.doi;
    let recommendations = [];
    
    if (doiUrl) {
      const doi = doiUrl.replace('https://doi.org/', '');
      try {
        const ssRes = await axios.get(`https://api.semanticscholar.org/recommendations/v1/papers/forpaper/DOI:${doi}?fields=paperId,title,authors,year,url,externalIds`);
        if (ssRes.data && ssRes.data.recommendedPapers) {
          recommendations = ssRes.data.recommendedPapers.slice(0, 5).map(p => {
            let recId = p.paperId;
            if (p.externalIds) {
                if (p.externalIds.DOI) recId = p.externalIds.DOI;
                else if (p.externalIds.ArXiv) recId = p.externalIds.ArXiv;
            }
            return {
                id: recId,
                title: p.title,
                author: p.authors && p.authors.length > 0 ? p.authors[0].name : 'Unknown Author',
                year: p.year,
                externalLink: p.url,
                isExternal: !p.externalIds?.DOI && !p.externalIds?.ArXiv // If no mapped ID, we might have to link out
            };
          });
        }
      } catch (err) {
        console.warn('Semantic Scholar recommendation failed:', err.message);
      }
    }

    if (recommendations.length === 0) {
      const relatedUrls = paperRes.data.related_works;
      if (relatedUrls && relatedUrls.length > 0) {
        const ids = relatedUrls.slice(0, 5).map(u => u.split('/').pop()).join('|');
        const relatedRes = await axios.get(`https://api.openalex.org/works?filter=openalex:${ids}`);
        recommendations = relatedRes.data.results.map(p => {
          let author = 'Unknown Author';
          if (p.authorships && p.authorships.length > 0) {
             author = p.authorships[0].author.display_name;
          }
          return {
            id: p.id.split('/').pop(),
            title: p.title,
            author: author,
            year: p.publication_year,
            externalLink: p.doi || p.id,
            isExternal: false
          };
        });
      }
    }
    
    res.json(recommendations);
  } catch (error) {
    console.error('Error fetching recommendations:', error.message);
    res.status(500).json({ message: 'Error fetching recommendations' });
  }
};

exports.getArxivPreprints = async (req, res) => {
  try {
    const searchQuery = 'cat:cs.AI OR cat:cs.CR OR cat:cs.LG';
    const apiUrl = `http://export.arxiv.org/api/query?search_query=${encodeURIComponent(searchQuery)}&sortBy=submittedDate&sortOrder=desc&max_results=15`;
    
    const response = await axios.get(apiUrl);
    const parser = new xml2js.Parser({ explicitArray: false });
    
    parser.parseString(response.data, (err, result) => {
      if (err) {
        throw new Error('Failed to parse arXiv XML');
      }
      
      let entries = result.feed.entry;
      if (!entries) entries = [];
      if (!Array.isArray(entries)) entries = [entries];
      
      const papers = entries.map(entry => {
        let authors = entry.author;
        if (!Array.isArray(authors)) authors = [authors];
        const authorNames = authors.map(a => a.name);
        
        let authorStr = authorNames[0] || 'Unknown Author';
        if (authorNames.length > 1) authorStr += ' et al.';
        
        const arxivId = entry.id.split('/abs/')[1];
        
        return {
          id: arxivId,
          openAlexId: null,
          title: entry.title ? entry.title.replace(/\\n/g, ' ').trim() : '',
          author: authorStr,
          authors: authorNames,
          abstract: entry.summary ? entry.summary.replace(/\\n/g, ' ').trim() : 'No abstract available.',
          description: entry.summary ? entry.summary.replace(/\\n/g, ' ').trim() : 'No abstract available.',
          year: entry.published ? new Date(entry.published).getFullYear() : null,
          publicationDate: entry.published,
          publisher: 'arXiv',
          venue: 'arXiv Preprint',
          doi: null,
          citedByCount: 0,
          type: 'preprint',
          category: 'Computer Science',
          keywords: ['AI', 'Cybersecurity', 'Machine Learning'],
          externalLink: entry.id,
          pdfUrl: `https://arxiv.org/pdf/${arxivId}.pdf`,
          sourceApi: 'arXiv'
        };
      });
      
      res.json(papers);
    });
  } catch (error) {
    console.error('Error fetching arXiv preprints:', error.message);
    res.status(500).json({ message: 'Error fetching arXiv preprints' });
  }
};

