const milestones = {
  AAPL: [
    ["1987-06-16", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/AAPL/history/?filter=splits"],
    ["2000-06-21", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/AAPL/history/?filter=splits"],
    ["2005-02-28", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/AAPL/history/?filter=splits"],
    ["2007-01-09", "Apple presenterte den første iPhone.", "https://www.apple.com/newsroom/2007/01/09Apple-Reinvents-the-Phone-with-iPhone/"],
    ["2014-06-09", "Aksjesplitt · 7 for 1", "https://finance.yahoo.com/quote/AAPL/history/?filter=splits"],
    ["2020-08-31", "Aksjesplitt · 4 for 1", "https://finance.yahoo.com/quote/AAPL/history/?filter=splits"]
  ],
  AMZN: [
    ["1998-06-02", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/AMZN/history/?filter=splits"],
    ["1999-01-05", "Aksjesplitt · 3 for 1", "https://finance.yahoo.com/quote/AMZN/history/?filter=splits"],
    ["1999-09-02", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/AMZN/history/?filter=splits"],
    ["2017-08-28", "Amazon fullførte oppkjøpet av Whole Foods Market.", "https://www.sec.gov/Archives/edgar/data/1018724/000119312517269093/d448689d8k.htm"],
    ["2022-06-06", "Aksjesplitt · 20 for 1", "https://finance.yahoo.com/quote/AMZN/history/?filter=splits"]
  ],
  F: [
    ["1983-12-02", "Aksjesplitt · 3 for 2", "https://finance.yahoo.com/quote/F/history/?filter=splits"],
    ["1986-06-03", "Aksjesplitt · 3 for 2", "https://finance.yahoo.com/quote/F/history/?filter=splits"],
    ["1988-01-13", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/F/history/?filter=splits"],
    ["1994-07-06", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/F/history/?filter=splits"],
    ["2010-08-02", "Ford fullførte salget av Volvo Cars.", "https://www.sec.gov/Archives/edgar/data/37996/000115752310006707/a6499435.htm"]
  ],
  GOOGL: [
    ["2021-01-14", "Google fullførte oppkjøpet av Fitbit.", "https://blog.google/products-and-platforms/devices/fitbit-acquisition/"],
    ["2022-07-18", "Aksjesplitt · 20 for 1", "https://finance.yahoo.com/quote/GOOGL/history/?filter=splits"]
  ],
  JPM: [
    ["1984-04-16", "Aksjesplitt · 3 for 2", "https://finance.yahoo.com/quote/JPM/history/?filter=splits"],
    ["1998-06-15", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/JPM/history/?filter=splits"],
    ["2000-06-12", "Aksjesplitt · 3 for 2", "https://finance.yahoo.com/quote/JPM/history/?filter=splits"],
    ["2023-05-01", "JPMorgan Chase overtok innskuddene og mesteparten av eiendelene til First Republic Bank.", "https://www.jpmorganchase.com/ir/news/2023/jpmc-acquires-substantial-majority-of-assets-and-assumes-certain-liabilities-of-first-republic-bank"]
  ],
  KO: [
    ["1968-06-03", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/KO/history/?filter=splits"],
    ["1977-06-01", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/KO/history/?filter=splits"],
    ["1986-07-01", "Aksjesplitt · 3 for 1", "https://finance.yahoo.com/quote/KO/history/?filter=splits"],
    ["1990-05-14", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/KO/history/?filter=splits"],
    ["1992-05-12", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/KO/history/?filter=splits"],
    ["1996-05-13", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/KO/history/?filter=splits"],
    ["2012-08-13", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/KO/history/?filter=splits"],
    ["2019-01-03", "Coca-Cola fullførte oppkjøpet av kaffekjeden Costa.", "https://investors.coca-colacompany.com/_assets/_f46f3cf37cd460897f31752fae36818f/cocacolacompany/news/2019-01-03_The_Coca_Cola_Company_Completes_Acquisition_of_958.pdf"]
  ],
  MCD: [
    ["1972-06-06", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/MCD/history/?filter=splits"],
    ["1982-10-07", "Aksjesplitt · 3 for 2", "https://finance.yahoo.com/quote/MCD/history/?filter=splits"],
    ["1984-09-25", "Aksjesplitt · 3 for 2", "https://finance.yahoo.com/quote/MCD/history/?filter=splits"],
    ["1986-06-26", "Aksjesplitt · 3 for 2", "https://finance.yahoo.com/quote/MCD/history/?filter=splits"],
    ["1987-06-23", "Aksjesplitt · 3 for 2", "https://finance.yahoo.com/quote/MCD/history/?filter=splits"],
    ["1989-06-19", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/MCD/history/?filter=splits"],
    ["1994-06-27", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/MCD/history/?filter=splits"],
    ["1999-03-08", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/MCD/history/?filter=splits"],
    ["2022-05-19", "McDonald’s inngikk avtale om å selge virksomheten i Russland.", "https://corporate.mcdonalds.com/corpmcd/our-stories/article/russia-govor.html"]
  ],
  MSFT: [
    ["1987-09-21", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/MSFT/history/?filter=splits"],
    ["1990-04-16", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/MSFT/history/?filter=splits"],
    ["1991-06-27", "Aksjesplitt · 3 for 2", "https://finance.yahoo.com/quote/MSFT/history/?filter=splits"],
    ["1992-06-15", "Aksjesplitt · 3 for 2", "https://finance.yahoo.com/quote/MSFT/history/?filter=splits"],
    ["1994-05-23", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/MSFT/history/?filter=splits"],
    ["1996-12-09", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/MSFT/history/?filter=splits"],
    ["1998-02-23", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/MSFT/history/?filter=splits"],
    ["1999-03-29", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/MSFT/history/?filter=splits"],
    ["2003-02-18", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/MSFT/history/?filter=splits"],
    ["2016-12-08", "Microsoft fullførte oppkjøpet av LinkedIn.", "https://blogs.microsoft.com/blog/2016/12/08/microsoft-and-linkedin-begin-journey-to-empower-professionals-around-the-world-to-achieve-more/"]
  ],
  NFLX: [
    ["2004-02-12", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/NFLX/history/?filter=splits"],
    ["2015-07-15", "Aksjesplitt · 7 for 1", "https://finance.yahoo.com/quote/NFLX/history/?filter=splits"],
    ["2016-01-06", "Netflix lanserte strømmetjenesten i over 130 nye land.", "https://about.netflix.com/en/news/netflix-is-now-available-around-the-world"],
    ["2025-11-17", "Aksjesplitt · 10 for 1", "https://finance.yahoo.com/quote/NFLX/history/?filter=splits"]
  ],
  NVDA: [
    ["2000-06-27", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/NVDA/history/?filter=splits"],
    ["2006-04-07", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/NVDA/history/?filter=splits"],
    ["2007-09-11", "Aksjesplitt · 3 for 2", "https://finance.yahoo.com/quote/NVDA/history/?filter=splits"],
    ["2020-04-27", "Nvidia fullførte oppkjøpet av Mellanox.", "https://nvidianews.nvidia.com/news/nvidia-completes-acquisition-of-mellanox-creating-major-force-driving-next-gen-data-centers"],
    ["2021-07-20", "Aksjesplitt · 4 for 1", "https://finance.yahoo.com/quote/NVDA/history/?filter=splits"],
    ["2024-06-10", "Aksjesplitt · 10 for 1", "https://finance.yahoo.com/quote/NVDA/history/?filter=splits"]
  ],
  RKLB: [
    ["2021-08-25", "Første handelsdag som RKLB etter fusjonen. Eldre kurser gjelder Vector Acquisition (VACQ).", "https://rocketlabcorp.com/updates/rocket-lab-completes-merger-with-vector-acquisition-corporation-to-become-publicly-traded-end-to-end-space-company/"],
    ["2022-01-18", "Rocket Lab fullførte oppkjøpet av SolAero.", "https://investors.rocketlabcorp.com/static-files/8e6d270c-7304-4b2f-9fb1-d86332a06c57"]
  ],
  SPOT: [
    ["2018-04-03", "Spotify ble direktenotert på New York-børsen.", "https://www.sec.gov/Archives/edgar/data/1639920/000156459019002688/ck0001639920-20f_20181231.htm"],
    ["2023-07-25", "Spotify rapporterte 220 millioner betalende abonnenter.", "https://newsroom.spotify.com/2023-07-25/spotify-reports-second-quarter-2023-earnings/"]
  ],
  TSLA: [
    ["2016-11-21", "Oppkjøpet av SolarCity ble fullført", "https://www.sec.gov/Archives/edgar/data/1318605/000156459017003118/tsla-10k_20161231.htm"],
    ["2020-08-31", "Aksjesplitt · 5 for 1", "https://ir.tesla.com/press-release/tesla-announces-five-one-stock-split"],
    ["2022-08-25", "Aksjesplitt · 3 for 1", "https://ir.tesla.com/press-release/tesla-announces-three-one-stock-split"]
  ],
  WMT: [
    ["1975-08-25", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/WMT/history/?filter=splits"],
    ["1980-12-17", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/WMT/history/?filter=splits"],
    ["1982-07-12", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/WMT/history/?filter=splits"],
    ["1983-07-11", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/WMT/history/?filter=splits"],
    ["1985-10-07", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/WMT/history/?filter=splits"],
    ["1987-07-13", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/WMT/history/?filter=splits"],
    ["1990-07-09", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/WMT/history/?filter=splits"],
    ["1993-02-26", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/WMT/history/?filter=splits"],
    ["1999-04-20", "Aksjesplitt · 2 for 1", "https://finance.yahoo.com/quote/WMT/history/?filter=splits"],
    ["2016-09-19", "Walmart fullførte oppkjøpet av nettbutikken Jet.com.", "https://corporate.walmart.com/news/2016/09/19/walmart-completes-acquisition-of-jet-com-inc"],
    ["2024-02-26", "Aksjesplitt · 3 for 1", "https://finance.yahoo.com/quote/WMT/history/?filter=splits"]
  ]
};
