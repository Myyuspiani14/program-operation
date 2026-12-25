#!/usr/bin/perl
use strict;
use warnings;
use utf8;
use JSON::PP;
use FindBin qw($Bin);
use File::Path qw(make_path);
use File::Copy qw(copy);

binmode STDOUT, ':encoding(UTF-8)';

my $ROOT = "$Bin/..";
my $PROG = "$ROOT/program";
my $DIV = "$ROOT/divisi";
make_path($PROG);
make_path($DIV);

my $JSON = JSON::PP->new->utf8(0);
my $CAMPAIGN_URL = 'https://myfundaction.or.id/campaigns?category=zakat';

sub read_json {
  my ($file) = @_;
  open my $fh, '<:encoding(UTF-8)', $file or die "Cannot open $file: $!";
  local $/;
  my $txt = <$fh>;
  close $fh;
  return $JSON->decode($txt);
}

my $ee_data = read_json("$Bin/data/ee.json");
my $new_data = read_json("$Bin/data/pillars.json");
my $extra_data = read_json("$Bin/data/pillar-extra.json");
my $concept_data = read_json("$Bin/data/div-concept.json");

my @divs = @{ $new_data->{divisions} };
my %div_by_name = map { $_->{name} => $_ } @divs;
my %div_by_slug = map { $_->{slug} => $_ } @divs;

# ---------- divisi hero photos ----------
my %div_image = (
  'economic-empowerment' => { file => 'desa-berkarya-hero.jpg',        alt => 'Warga desa dan pendamping MyFundAction di kebun komunitas' },
  'environment'          => { file => 'wash-hero.jpg',                 alt => 'Warga mengisi air bersih dari sumur bor komunitas' },
  'food-security'        => { file => 'operasi-makan-gratis-hero.jpg', alt => 'Relawan menyiapkan porsi makan bergizi di dapur komunitas' },
  'education'            => { file => 'lentera-indonesia-hero.jpg',    alt => 'Siswa membuka buku baru di ruang kelas yang baru direnovasi' },
  'islamic-world'        => { file => 'gaza-hope-village-hero.jpg',    alt => 'Keluarga memasuki rumah baru di kawasan hunian yang dibangun kembali' },
);

# ---------- normalise pillars ----------
my @pillars;
for my $p (@{ $ee_data->{PROGRAMS} }) {
  $p->{division} = 'Economic Empowerment';
  $p->{isEE} = 1;
  $p->{slug} = $p->{key};
  $p->{programs} = $p->{subs};
  $p->{about}{eyebrow} ||= "Tentang $p->{name}";
  push @pillars, $p;
}
for my $p (@{ $new_data->{pillars} }) {
  $p->{isEE} = 0;
  $p->{about}{eyebrow} ||= "Tentang $p->{name}";
  $p->{short} = $p->{tagline} unless $p->{short};
  my $x = $extra_data->{ $p->{slug} };
  if ($x) {
    for my $k (qw(image imageAlt imageCaption promises)) {
      $p->{$k} = $x->{$k} unless $p->{$k};
    }
  }
  push @pillars, $p;
}
@pillars = sort { $a->{num} <=> $b->{num} } @pillars;
my %pillar_by_slug = map { $_->{slug} => $_ } @pillars;

sub name_html {
  my ($p) = @_;
  return $p->{nameHtml} if $p->{nameHtml};
  my $name = $p->{name};
  if ($name =~ /^(.*\s)(\S+)$/) {
    return $1 . '<span>' . $2 . '</span>';
  }
  return '<span>' . $name . '</span>';
}

for my $p (@pillars) {
  my @items = map {
    my %i = %$_;
    $i{division} = 'Islamic World' if $i{division} eq 'Dunia Islam';
    \%i;
  } @{ $p->{integration}{items} };
  $p->{integration}{items} = \@items;
}

my @ee_pillars = grep { $_->{isEE} } @pillars;
my $TOTAL_PILLARS = scalar @pillars;
my $TOTAL_PROGRAMS = 0;
$TOTAL_PROGRAMS += scalar @{ $_->{programs} } for @pillars;
my $TOTAL_DIVISIONS = scalar @divs;

my $TIMELINE = $ee_data->{TIMELINE};
my $SDGS = $ee_data->{SDGS};
my @ALL_SDGS = @{ $ee_data->{ALL_SDGS} };

my @ICONS = (
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M17 7h4v4"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v5h5"/><path d="M9 14l2 2 3.5-3.5"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 5.3a3.2 3.2 0 0 1 0 5.4"/><path d="M18 20c0-2.6-1.4-4.9-3.5-5.7"/></svg>'
);

sub esc {
  my ($s) = @_;
  $s = '' unless defined $s;
  $s =~ s/&/&amp;/g;
  $s =~ s/</&lt;/g;
  $s =~ s/>/&gt;/g;
  $s =~ s/"/&quot;/g;
  $s =~ s/'/&#39;/g;
  return $s;
}

sub write_file {
  my ($path, $content) = @_;
  open my $fh, '>:encoding(UTF-8)', $path or die "Cannot write $path: $!";
  print $fh $content;
  close $fh;
  print "wrote $path (" . length($content) . " chars)\n";
}

sub donate_btn {
  my ($cls, $label) = @_;
  return qq{<a class="$cls" href="$CAMPAIGN_URL" target="_blank" rel="noopener">$label</a>};
}

# ---------- shared partials ----------

sub head_html {
  my (%a) = @_;
  my $root = $a{root} // '';
  my $t = esc($a{title});
  my $d = esc($a{desc});
  return <<"HTML";
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>$t</title>
<meta name="description" content="$d">
<meta name="ee-stats-sheet" content="https://docs.google.com/spreadsheets/d/1ZKSnYvyTHJoxGEMqOOwfSo9qP2fclMUs_q7cCOMSm-U/edit?usp=sharing&amp;gid=1551799637">
<meta name="theme-color" content="#F5C518">
<link rel="icon" type="image/png" href="${root}assets/favicon-myfundaction.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${root}assets/pk.css">
</head>
<body class="${\ esc($a{body_class} // '') }">
<noscript><style>.reveal{opacity:1;transform:none}.toc-fill{transform:scaleX(1);transition:none}.toc-track i{background:#F5C518;border-color:#B57600}.divmap-detail[hidden],.divmap-detail [data-div-panel][hidden]{display:block!important}.fan-map-toggle,.dd-close{display:none!important}</style></noscript>
<a class="skip" href="#main">Lewati ke konten utama</a>
HTML
}

sub header_html {
  my (%a) = @_;
  my $root = $a{root} // '';
  my $active = $a{active} // '';
  my $active_div = $a{active_div} // '';

  my $drop = '';
  for my $d (@divs) {
    my @ps = grep { $_->{division} eq $d->{name} } @pillars;
    my $nprog = 0;
    $nprog += scalar @{ $_->{programs} } for @ps;
    my $cur = ($active_div eq $d->{slug}) ? ' is-current' : '';
    my $acur = ($active_div eq $d->{slug}) ? ' aria-current="page"' : '';
    $drop .= qq{        <a class="nav-drop-link$cur" href="${root}divisi/$d->{slug}.html"$acur>\n};
    $drop .= qq{          <span class="nd-num" aria-hidden="true">$d->{num}</span>\n};
    $drop .= qq{          <span class="nd-body"><b>} . esc($d->{name}) . qq{</b><small>} . scalar(@ps) . qq{ pilar &middot; $nprog program</small></span>\n};
    $drop .= qq{        </a>\n};
  }
  my $prog_cls = 'nav-link nav-drop-btn' . (($active eq 'program') ? ' is-active' : '');
  my $program_item = <<"HTML";
      <div class="nav-item has-drop">
        <button class="$prog_cls" type="button" aria-expanded="false" aria-controls="nav-prog-menu">Program <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
        <div class="nav-drop" id="nav-prog-menu">
          <p class="nav-drop-eyebrow">Pilih Divisi</p>
$drop          <a class="nav-drop-all" href="${root}program.html">Peta semua divisi <span aria-hidden="true">&rarr;</span></a>
        </div>
      </div>
HTML

  my @items = (
    { key => 'tentang', href => "${root}tentang.html", label => 'Tentang' },
    { key => 'dampak',  href => "${root}dampak.html",  label => 'Dampak' },
  );
  my ($tentang_nav, $dampak_nav) = ('', '');
  for my $it (@items) {
    my $cur = ($active eq $it->{key}) ? ' aria-current="page"' : '';
    my $cls = 'nav-link' . (($active eq $it->{key}) ? ' is-active' : '');
    my $html = qq{      <a class="$cls" href="$it->{href}"$cur>$it->{label}</a>\n};
    if ($it->{key} eq 'tentang') { $tentang_nav = $html; } else { $dampak_nav = $html; }
  }
  my $cta_btn = donate_btn('btn btn-gold', 'Dukung Program');
  return <<"HTML";
<header class="site-head" id="top">
  <div class="wrap head-inner">
    <div class="brand">
      <a class="brand-logo-link" href="https://myfundaction.or.id/" target="_blank" rel="noopener" aria-label="MyFundAction — situs utama">
        <img class="brand-logo" src="${root}assets/myfundaction-logo-color.png" alt="MyFundAction" width="1200" height="276">
      </a>
      <span class="brand-divider" aria-hidden="true"></span>
      <a class="brand-sub" href="${root}index.html" aria-label="Program Kerja — beranda">
        <b>Program Kerja</b>
        <small>5 Divisi Berkelanjutan</small>
      </a>
    </div>

    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav" aria-label="Buka menu navigasi">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
        <path d="M4 7h16M4 12h16M4 17h16"/>
      </svg>
    </button>

    <nav class="nav" id="nav" aria-label="Navigasi utama">
$tentang_nav$program_item$dampak_nav      $cta_btn
    </nav>
  </div>
</header>
HTML
}

sub footer_html {
  my (%a) = @_;
  my $root = $a{root} // '';
  my $divs = '';
  for my $d (@divs) {
    $divs .= qq{      <a href="${root}divisi/$d->{slug}.html">$d->{name}</a><br>\n};
  }
  return <<"HTML";
<footer class="site-foot">
  <div class="wrap foot-grid">
    <div>
      <a class="foot-brand" href="https://myfundaction.or.id/" target="_blank" rel="noopener" aria-label="MyFundAction — situs utama">
        <img class="foot-logo" src="${root}assets/myfundaction-logo-white.png" alt="MyFundAction" width="1054" height="251">
      </a>
      <p>Program Kerja MyFundAction Indonesia. $TOTAL_DIVISIONS divisi, $TOTAL_PILLARS pilar, $TOTAL_PROGRAMS program — satu tujuan: warga berdaya dan layanan yang bertahan setelah pendampingan berakhir.</p>
    </div>

    <div>
      <h4>Divisi</h4>
$divs    </div>

    <div>
      <h4>Jelajahi</h4>
      <a href="${root}tentang.html">Tentang</a><br>
      <a href="${root}program.html">Peta Divisi</a><br>
      <a href="${root}dampak.html">Dampak</a><br>
      <a href="$CAMPAIGN_URL" target="_blank" rel="noopener">Dukung Program</a><br>
      <a href="${root}dukung-program.html">Untuk Mitra &amp; Donor</a><br>
      <a href="${root}dashboard-myfundaction.html">Dashboard Dampak</a><br>
      <button class="foot-print" type="button" data-print>Cetak Ringkasan</button>
    </div>

    <div>
      <h4>Catatan</h4>
      <p>Angka dampak mengikuti dashboard internal MyFundAction Indonesia dan diperbarui otomatis di halaman yang menampilkannya. Rentang biaya bersifat ilustratif. Halaman ini adalah konsep &mdash; kontak dan rekening resmi dilengkapi pada versi publikasi.</p>
    </div>
  </div>

  <div class="wrap foot-bottom">
    <span>&copy; 2026 Program Kerja &middot; MyFundAction Indonesia. Konsep oleh Muhammad Yuspiani, Jakarta, November 2026.</span>
    <span>Disusun dengan data dashboard MyFundAction Indonesia.</span>
  </div>
</footer>
<script src="${root}assets/pk.js" defer></script>
</body>
</html>
HTML
}

sub cta_html {
  my (%a) = @_;
  return <<"HTML";
<section class="cta-wrap" id="ajak">
  <div class="wrap">
    <div class="cta reveal">
      <div>
        <p class="eyebrow">$a{eyebrow}</p>
        <h2>$a{heading}</h2>
        <p>$a{text}</p>
      </div>
      <div class="cta-actions">
$a{buttons}
      </div>
    </div>
  </div>
</section>
HTML
}

sub sdg_html {
  my (%a) = @_;
  my $root = $a{root} // '';
  my $label = $a{label} // 'Selaras dengan';
  my $numbers = $a{numbers};
  my $out = qq{<div class="sdg reveal" aria-label="Tujuan Pembangunan Berkelanjutan yang didukung">\n};
  $out .= qq{  <span class="sdg-label">$label</span>\n};
  for my $n (@$numbers) {
    my $sdg = $SDGS->{$n};
    next unless $sdg;
    my $file = sprintf('%02d', $n);
    $out .= qq{  <span><img src="${root}assets/sdg/sdg-$file.jpg" alt="SDG $n: } . esc($sdg->{label}) . qq{" width="46" height="46" loading="lazy">} . esc($sdg->{label}) . qq{</span>\n};
  }
  $out .= "</div>\n";
  return $out;
}

sub timeline_html {
  my $out = qq{<ol class="steps">\n};
  my $i = 0;
  for my $s (@$TIMELINE) {
    $i++;
    $out .= qq{  <li class="step reveal">\n};
    $out .= qq{    <span class="step-num" aria-hidden="true">$i</span>\n};
    $out .= qq{    <span class="step-time">} . esc($s->{time}) . qq{</span>\n};
    $out .= qq{    <h3>} . esc($s->{title}) . qq{</h3>\n};
    $out .= qq{    <p>} . esc($s->{desc}) . qq{</p>\n};
    $out .= qq{    <p class="pass"><b>Lulus jika:</b> } . esc($s->{pass}) . qq{</p>\n};
    $out .= qq{  </li>\n};
  }
  $out .= "</ol>\n";
  return $out;
}

sub donor_grid_html {
  my (%a) = @_;
  my $name = $a{name} // 'program ini';
  return <<"HTML";
<div class="donor-grid">
  <article class="donor reveal"><span class="tag">Adopsi &middot; satu siklus</span><h3>Danai satu program</h3><p>Danai $name selama satu siklus. Anda menerima laporan ESG, data baseline, dan capaian di setiap tahap pendampingan.</p></article>
  <article class="donor reveal"><span class="tag">PO rutin &middot; co-branding</span><h3>Jadi off-taker</h3><p>Beli produk atau jasa yang dihasilkan warga, bukan hanya mendanainya. Komitmen pembelian rutin menjaga usaha tetap hidup.</p></article>
  <article class="donor reveal"><span class="tag">Mentor &middot; pro bono</span><h3>Kirim pendamping</h3><p>Mentor vokasi, desainer kemasan, atau praktisi digital. Keahlian tim Anda menjadi percepatan yang tidak bisa dibeli dengan uang.</p></article>
</div>
HTML
}

sub partner_table_html {
  my ($rows) = @_;
  my $out = qq{<div class="table-wrap reveal">\n  <table>\n};
  $out .= qq{    <caption class="vh">Ringkasan sasaran dan rentang dukungan</caption>\n};
  $out .= qq{    <thead><tr><th scope="col">Program</th><th scope="col">Lokasi sasaran</th><th scope="col">Jumlah sasaran</th><th scope="col">Rentang dukungan</th></tr></thead>\n    <tbody>\n};
  for my $r (@$rows) {
    $out .= qq{      <tr><td data-label="Program"><strong>} . esc($r->{name}) . qq{</strong></td><td data-label="Lokasi sasaran">} . esc($r->{location}) . qq{</td><td data-label="Jumlah sasaran">} . esc($r->{target}) . qq{</td><td class="num" data-label="Rentang dukungan">} . esc($r->{range}) . qq{</td></tr>\n};
  }
  $out .= qq{    </tbody>\n  </table>\n</div>\n};
  return $out;
}

my %DIV_ICON = (
  'economic-empowerment' => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M17 7h4v4"/></svg>',
  'environment' => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2s6 6.1 6 10.1a6 6 0 0 1-12 0c0-4 6-10.1 6-10.1z"/><path d="M9.4 14.6a2.7 2.7 0 0 0 2.6 2.4"/></svg>',
  'food-security' => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12h17a8.5 8.5 0 0 1-17 0z"/><path d="M8.5 8.6c0-1.3.9-1.9.9-3.1"/><path d="M12.5 8.6c0-1.3.9-1.9.9-3.1"/><path d="M16.5 8.6c0-1.3.9-1.9.9-3.1"/></svg>',
  'education' => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.6C10.4 5.3 8.3 4.7 5.5 4.7H4v13h1.5c2.8 0 4.9.6 6.5 1.9 1.6-1.3 3.7-1.9 6.5-1.9H20v-13h-1.5c-2.8 0-4.9.6-6.5 1.9z"/><path d="M12 6.6v13"/></svg>',
  'islamic-world' => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.4 14.8A8 8 0 1 1 9.2 4.6a6.4 6.4 0 0 0 10.2 10.2z"/><path d="M17.6 5.2v3.2"/><path d="M16 6.8h3.2"/></svg>',
);

sub pillar_fan_html {
  my (%opt) = @_;
  my $list      = $opt{items} || \@pillars;
  my $all_href  = exists $opt{all_href}  ? $opt{all_href}  : 'program.html';
  my $all_label = exists $opt{all_label} ? $opt{all_label} : 'Lihat semua pilar';
  my $total     = exists $opt{total}     ? $opt{total}     : scalar @$list;
  my $show_divs = exists $opt{show_divs} ? $opt{show_divs} : 1;
  my %div_slug = map { $_->{name} => $_->{slug} } @divs;
  my $cards = '';
  for my $p (@$list) {
    my $n = scalar @{ $p->{programs} };
    my $big = sprintf('%02d', $p->{num});
    my $slug = $div_slug{ $p->{division} } || '';
    my $ico = $DIV_ICON{$slug} || $ICONS[0];
    my $label = "Pilar $big: $p->{name} \x{2014} $p->{division}, $n program";
    $cards .= <<"HTML";
      <a class="fan-card" href="program/$p->{slug}.html" data-fan-card data-num="$big" data-name="@{[ esc($p->{name}) ]}" data-div="@{[ esc($p->{division}) ]}" aria-label="@{[ esc($label) ]}">
        <img class="fan-bg" src="@{[ esc($p->{image}) ]}" alt="" width="1536" height="1024" loading="lazy">
        <span class="fan-shade" aria-hidden="true"></span>
        <span class="fan-top">
          <span class="fan-num">$big</span>
          <span class="fan-ico" aria-hidden="true">$ico</span>
        </span>
        <span class="fan-body">
          <span class="fan-div">@{[ esc($p->{division}) ]}</span>
          <span class="fan-name">@{[ name_html($p) ]}</span>
          <span class="fan-tag">@{[ esc($p->{tagline}) ]}</span>
          <span class="fan-foot">
            <span class="fan-progs">$n program</span>
            <span class="fan-go">Jelajahi Pilar <span aria-hidden="true">&rarr;</span></span>
          </span>
        </span>
      </a>
HTML
  }
  my $divs = '';
  if ($show_divs) {
    for my $d (@divs) {
      my @dp = grep { $_->{division} eq $d->{name} } @pillars;
      $divs .= qq{    <a href="divisi/$d->{slug}.html"><i>} . sprintf('%02d', $d->{num}) . qq{</i>} . esc($d->{name}) . qq{ <small>@{[ scalar @dp ]} pilar</small></a>\n};
    }
    $divs = qq{<nav class="fan-divs" aria-label="Buka halaman divisi">\n$divs</nav>\n};
  }
  my $all = $all_href ? qq{    <a class="fan-all" href="$all_href">$all_label <span aria-hidden="true">&rarr;</span></a>\n} : '';
  return <<"HTML";
<div class="fan reveal" data-fan>
  <div class="fan-stage" data-fan-stage>
$cards  </div>
  <div class="fan-bar">
    <div class="fan-ctrl">
      <button class="fan-btn" type="button" data-fan-prev aria-label="Pilar sebelumnya"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
      <button class="fan-btn" type="button" data-fan-next aria-label="Pilar berikutnya"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>
      <p class="fan-pos" aria-live="polite"><b data-fan-cur>01</b><span> / $total</span></p>
      <p class="fan-now" aria-hidden="true"><span data-fan-div>Economic Empowerment</span><b data-fan-name>Desa Berkarya</b></p>
    </div>
$all  </div>
</div>
$divs
HTML
}

sub facts_html {
  my (%a) = @_;
  my $more = $a{more} ? qq{ <a class="facts-more" href="dampak.html">Lihat halaman Dampak <span aria-hidden="true">&rarr;</span></a>} : '';
  return <<"HTML";
<section class="facts" aria-label="Data dampak MyFundAction Indonesia">
  <div class="wrap">
    <div class="facts-head reveal">
      <p class="eyebrow">Our Impact</p>
      <h2>Dampak yang Kami Hasilkan</h2>
    </div>
    <div class="facts-grid">
      <div class="fact reveal">
        <span class="fact-label">Kegiatan implementasi</span>
        <strong data-count="142" data-live="programs">142</strong>
        <span class="fact-sub">di seluruh divisi MyFundAction</span>
      </div>
      <div class="fact reveal">
        <span class="fact-label">Penerima manfaat</span>
        <strong data-count="50667" data-live="beneficiaries">50.667</strong>
        <span class="fact-sub">tercatat di dashboard program</span>
      </div>
      <div class="fact reveal">
        <span class="fact-label">Relawan aktif</span>
        <strong data-count="911" data-live="volunteers">911</strong>
        <span class="fact-sub">bekerja di lapangan</span>
      </div>
      <div class="fact reveal">
        <span class="fact-label">Divisi kemanusiaan</span>
        <strong data-count="6" data-live="divisions">6</strong>
        <span class="fact-sub">dalam satu rencana desa</span>
      </div>
    </div>
    <p class="stats-note"><span class="live-dot" id="liveDot" hidden aria-hidden="true"></span>Angka seluruh program MyFundAction Indonesia per <span data-live="updated">19 Desember 2026</span>.$more</p>
  </div>
</section>
HTML
}

# ---------- HOME ----------
sub build_home {
  my $root = '';
  my $meta = qq{\n}.qq{};

  my $strip = '';
  for my $d (@divs) {
    my @dp = grep { $_->{division} eq $d->{name} } @pillars;
    my $np = 0;
    $np += scalar @{ $_->{programs} } for @dp;
    $strip .= qq{        <a class="divstrip-card reveal" href="divisi/$d->{slug}.html">\n};
    $strip .= qq{          <span class="ds-num" aria-hidden="true">$d->{num}</span>\n};
    $strip .= qq{          <span class="ds-body"><b>} . esc($d->{name}) . qq{</b><small>@{[ scalar @dp ]} pilar &middot; $np program</small></span>\n};
    $strip .= qq{          <span class="ds-arrow" aria-hidden="true">&rarr;</span>\n};
    $strip .= qq{        </a>\n};
  }

  my $body = <<"HTML";
<main id="main">
  <div class="home-view">

    <section class="home-hero" aria-labelledby="homeTitle">
      <div class="home-hero-media">
        <img src="assets/desa-berkarya-hero.jpg" alt="Warga desa dan pendamping MyFundAction di kebun komunitas" width="1536" height="1024">
      </div>
      <div class="wrap home-intro">
        <p class="eyebrow">Program Kerja &middot; MyFundAction Indonesia</p>
        <h1 id="homeTitle">Kebaikan yang <span>tumbuh dari akar.</span></h1>
        <p class="home-lead">Kami tidak menyalurkan bantuan yang habis &mdash; kami mendampingi warga membangun keterampilan, layanan dasar, dan penghidupan yang bertahan setelah program selesai: dari desa dan pemuda, sampai air bersih, pangan, sekolah, dan pemulihan Gaza.</p>
        <div class="home-actions">
          <a class="btn btn-gold" href="program.html">Jelajahi Divisi</a>
          @{[ donate_btn('btn btn-outline', 'Dukung Program') ]}
        </div>
      </div>
    </section>

    @{[ facts_html(more => 1) ]}

    <section class="section soft" id="divisi">
      <div class="wrap">
        <div class="sec-head reveal">
          <p class="eyebrow">Lima Divisi</p>
          <h2>Pilih divisi, temukan pilarnya.</h2>
          <p>Setiap divisi menaungi pilar-pilar yang saling menopang. Buka satu divisi untuk melihat pilarnya, lalu masuk ke pilar untuk membaca konsep, isian program, dan rantai integrasinya.</p>
        </div>
        <div class="divstrip">
$strip        </div>
        <div class="home-about-actions reveal">
          <a class="btn btn-outline" href="tentang.html">Tentang program kerja</a>
        </div>
      </div>
    </section>

@{[ cta_html(
  eyebrow => 'Mulai dari mana?',
  heading => 'Satu <span>keputusan</span> baik, menghasilkan satu <span>ekosistem</span> berkelanjutan.',
  text => 'Pilih satu pilar, satu program, atau satu peran. Kami akan menyusun rencana bersama &mdash; dengan anggaran, indikator, dan laporan yang jelas.',
  buttons => qq{        @{[ donate_btn('btn btn-gold', 'Dukung Program') ]}\n        <a class="btn btn-outline" href="dashboard-myfundaction.html">Lihat Dashboard Dampak</a>}
) ]}
  </div>
</main>
HTML

  my $html = head_html(
    root => $root,
    title => "Program Kerja — $TOTAL_DIVISIONS Divisi, $TOTAL_PILLARS Pilar, $TOTAL_PROGRAMS Program · MyFundAction Indonesia",
    desc => "Program Kerja MyFundAction Indonesia: lima divisi, $TOTAL_PILLARS pilar, $TOTAL_PROGRAMS program — dari Economic Empowerment dan Environment sampai Food Security, Education, dan Islamic World.",
    body_class => 'page-home'
  ) . header_html(root => $root, active => 'beranda') . "\n" . $body . "\n" . footer_html(root => $root);
  write_file("$ROOT/index.html", $html);
}

# ---------- THEORY OF CHANGE ----------
my @TOC_STAGES = (
  ['Situasi / Masalah', 'Problem'],
  ['Masukan', 'Inputs'],
  ['Aktivitas', 'Activities'],
  ['Keluaran', 'Outputs'],
  ['Hasil', 'Outcomes'],
  ['Dampak', 'Impact']
);

sub toc_html {
  my ($texts) = @_;
  return '' unless $texts && @$texts;
  my $track = '';
  my $cards = '';
  my $total = @TOC_STAGES;
  for my $i (0 .. $total - 1) {
    last if $i >= @$texts;
    my $st = $TOC_STAGES[$i];
    $track .= '<i aria-hidden="true"></i>';
    my $n = sprintf('%02d', $i + 1);
    my $cls = $i == $total - 1 ? ' is-impact' : '';
    my $delay = 60 + $i * 80;
    $cards .= <<"HTML";
      <article class="toc-step reveal$cls" style="transition-delay:${delay}ms">
        <span class="toc-num" aria-hidden="true">$n</span>
        <span class="toc-en">$st->[1]</span>
        <h3>$st->[0]</h3>
        <p>@{[ esc($texts->[$i]) ]}</p>
      </article>
HTML
  }
  return <<"HTML";
    <div class="toc">
      <div class="toc-track reveal" aria-hidden="true"><span class="toc-fill"></span>$track</div>
      <div class="toc-grid">
$cards      </div>
    </div>
HTML
}

# ---------- TENTANG ----------
sub build_tentang {
  my $root = '';
  my @toc = (
    'Keluarga rentan hidup tanpa penghasilan tetap, air bersih, pangan cukup, dan layanan dasar — bergantung pada bantuan yang datang lalu pergi.',
    'Dana amanah, relawan, tim lapangan, mitra lokal, teknologi, dan jaringan pembeli yang disiapkan bersama warga.',
    'Pelatihan dan pendampingan, pembangunan fasilitas, layanan kesehatan, dan distribusi bantuan yang dirancang bersama warga.',
    'Kelompok usaha berjalan, kelas dan sanitasi layak, air bersih tersedia, pangan bergizi tersalur, dan layanan kesehatan menjangkau warga.',
    'Pendapatan keluarga meningkat, anak kembali belajar, warga lebih sehat, dan komunitas mengelola layanannya sendiri.',
    'Komunitas tangguh dan mandiri — hidup layak, dan layanan tetap berjalan setelah pendampingan selesai.'
  );

  my @principles = (
    ['Berbasis komunitas', 'Program dimulai dari potensi, kebutuhan, dan aspirasi warga — bukan dari template yang sama untuk semua.'],
    ['Pemuda-led & inklusif', 'Pemuda diposisikan sebagai penggerak utama; perempuan, penyandang disabilitas, dan kelompok rentan dilibatkan penuh.'],
    ['Berorientasi pasar', 'Hasil karya komunitas dihubungkan dengan kebutuhan nyata pasar, korporasi, dan platform digital.'],
    ['Berkelanjutan & ramah lingkungan', 'Zero waste, efisiensi energi, dan pelestarian lingkungan menyatu di dalam kegiatan ekonomi dan layanan.'],
    ['Terukur & bisa direplikasi', 'Setiap program diukur dengan indikator yang jelas: pendapatan, akses, legalitas, serapan kerja, dan kemandirian.']
  );
  my $prin = '';
  my $pnum = 0;
  for my $pr (@principles) {
    $pnum++;
    $prin .= qq{          <article class="principle reveal"><span class="pr-num" aria-hidden="true">0$pnum</span><h3>} . esc($pr->[0]) . qq{</h3><p>} . esc($pr->[1]) . qq{</p></article>\n};
  }

  my $body = <<"HTML";
<main id="main">
  <section class="page-hero" aria-labelledby="pageTitle">
    <div class="wrap">
      <p class="eyebrow">Tentang Program Kerja</p>
      <h1 id="pageTitle">Kami bekerja di akar rumput, <span>bukan di atas kertas.</span></h1>
      <p class="page-lead">Program Kerja MyFundAction Indonesia adalah payung dari $TOTAL_DIVISIONS divisi, $TOTAL_PILLARS pilar, dan $TOTAL_PROGRAMS program yang dirancang untuk saling menopang &mdash; dari desa dan pemuda sampai air bersih, pangan, sekolah, rumah ibadah, dan pemulihan Gaza.</p>
    </div>
  </section>

  <section class="section soft" id="divisi">
    <div class="wrap">
      <div class="sec-head reveal">
        <p class="eyebrow">Divisi &amp; Pilar</p>
        <h2>Berjalan harmonis berkelanjutan.</h2>
        <p>Setiap pilar saling terhubung: kebun memasok dapur, kelas menyiapkan pengelolanya, dan usaha warga menghidupkan pasar di sekitarnya &mdash; sehingga program berjalan harmonis dan berkelanjutan.</p>
      </div>
      @{[ pillar_fan_html() ]}
    </div>
  </section>

  <section class="section" id="tentang-kami">
    <div class="wrap">
      <div class="about-wide">
        <div class="about-head reveal">
          <p class="eyebrow">Tentang Kami</p>
          <h2>Satu pertanyaan yang sangat praktis.</h2>
          <a class="link-arrow about-link" href="program.html">Buka peta program <span aria-hidden="true">&rarr;</span></a>
        </div>
        <div class="about-copy about-cols reveal">
          <p>Program Kerja adalah cara MyFundAction Indonesia menjawab satu pertanyaan praktis: bagaimana sebuah keluarga bisa hidup layak dan bertahan tanpa bergantung pada bantuan?</p>
          <p>Jawabannya disusun dalam pilar-pilar yang saling memasok: kebun memasok dapur, dapur memasok kedai, kedai memasok pasar, dan pasar menghidupi warga.</p>
          <p>Program lintas divisi berjalan dalam satu rencana komunitas: sumur membuka lahan kebun, kelas menyiapkan pengelolanya, bank sampah menjaga lingkungannya, rumah ibadah menjaga ruang sosialnya.</p>
          <p>Setiap program berjalan bertahap dengan indikator lulus yang jelas. Ukuran keberhasilan bukan bantuan yang disalurkan, tetapi usaha dan layanan yang tetap berjalan ketika kami pergi.</p>
        </div>
      </div>
      <div class="about-points reveal" role="list" aria-label="Sekilas program kerja">
        <div class="ap-item" role="listitem"><span class="ap-step">01</span><strong class="ap-num">$TOTAL_DIVISIONS</strong><span class="ap-label">Divisi kerja</span></div>
        <div class="ap-item" role="listitem"><span class="ap-step">02</span><strong class="ap-num">$TOTAL_PILLARS</strong><span class="ap-label">Pilar program</span></div>
        <div class="ap-item" role="listitem"><span class="ap-step">03</span><strong class="ap-num">$TOTAL_PROGRAMS</strong><span class="ap-label">Program berjalan</span></div>
        <div class="ap-item" role="listitem"><span class="ap-step">04</span><strong class="ap-num">24</strong><span class="ap-label">Bulan pendampingan</span></div>
        <div class="ap-item" role="listitem"><span class="ap-step">05</span><strong class="ap-num">100%</strong><span class="ap-label">Diserahkan ke warga</span></div>
      </div>
    </div>
  </section>

  <section class="section soft" id="toc" aria-labelledby="tocTitle">
    <div class="wrap">
      <div class="sec-head reveal">
        <p class="eyebrow">Theory of Change</p>
        <h2 id="tocTitle">Dari masalah ke dampak, satu alur yang jelas.</h2>
        <p>Perubahan tidak lahir dari satu program saja. Kami memetakannya dalam satu alur &mdash; dari masalah yang dihadapi warga sampai dampak yang bertahan setelah pendampingan selesai.</p>
      </div>
      @{[ toc_html(\@toc) ]}
    </div>
  </section>

  <section class="section" id="prinsip">
    <div class="wrap">
      <div class="sec-head reveal">
        <p class="eyebrow">Prinsip</p>
        <h2>Lima prinsip yang menjaga cara kerja.</h2>
        <p>Prinsip yang sama dipakai untuk memilih program, mendampingi warga, dan mengukur hasilnya.</p>
      </div>
      <div class="principles-grid">
$prin      </div>
    </div>
  </section>

  <section class="section" id="alur">
    <div class="wrap">
      <div class="sec-head reveal">
        <p class="eyebrow">Alur Pendampingan</p>
        <h2>24 bulan, lima tahap, satu tujuan: mandiri.</h2>
        <p>Kerangka pendampingan program pemberdayaan. Setiap tahap punya indikator lulus. Kami tidak berpindah tahap hanya karena jadwal, tetapi karena kelompoknya siap.</p>
      </div>
      @{[ timeline_html() ]}
      <p class="steps-foot reveal"><b>Bulan 24 bukan akhir.</b> Itu titik ketika komunitas mengambil alih &mdash; dan kami mulai menyiapkan komunitas berikutnya.</p>
    </div>
  </section>

@{[ cta_html(
  eyebrow => 'Mulai dari satu pilar',
  heading => 'Satu keputusan bisa memulai <span>satu ekosistem.</span>',
  text => 'Pilih divisi, pilar, atau program yang paling dekat dengan Anda. Kami akan menyusun rencana bersama — dengan anggaran, indikator, dan laporan yang jelas.',
  buttons => qq{        @{[ donate_btn('btn btn-gold', 'Dukung Program') ]}\n        <a class="btn btn-outline" href="program.html">Jelajahi $TOTAL_DIVISIONS Divisi</a>}
) ]}
</main>
HTML

  my $html = head_html(
    root => $root,
    title => "Tentang — Program Kerja · MyFundAction Indonesia",
    desc => "Tentang Program Kerja MyFundAction Indonesia: lima divisi, $TOTAL_PILLARS pilar, $TOTAL_PROGRAMS program, theory of change, prinsip, dan alur pendampingan 24 bulan.",
    body_class => 'page-tentang'
  ) . header_html(root => $root, active => 'tentang') . "\n" . $body . "\n" . footer_html(root => $root);
  write_file("$ROOT/tentang.html", $html);
}

# ---------- PROGRAM DIRECTORY ----------
sub division_fan_html {
  my $cards = '';
  my $panels = '';
  for my $d (@divs) {
    my @ps = grep { $_->{division} eq $d->{name} } @pillars;
    my $np = scalar @ps;
    my $nprog = 0;
    $nprog += scalar @{ $_->{programs} } for @ps;
    my $big = sprintf('%02d', $d->{num});
    my $img = $div_image{$d->{slug}};
    my $ico = $DIV_ICON{$d->{slug}} || $ICONS[0];
    my $title = name_html($d);
    my $label = "Divisi $big: $d->{name} \x{2014} $np pilar, $nprog program";
    $cards .= <<"HTML";
      <button class="fan-card" type="button" data-fan-card data-div-slug="$d->{slug}" data-num="$big" data-name="@{[ esc($d->{name}) ]}" data-div="Divisi $big &middot; $np pilar &middot; $nprog program" aria-label="@{[ esc($label) ]}" aria-controls="detail-$d->{slug}" aria-expanded="false">
        <img class="fan-bg" src="assets/$img->{file}" alt="" width="1536" height="1024" loading="lazy">
        <span class="fan-shade" aria-hidden="true"></span>
        <span class="fan-top">
          <span class="fan-num">$big</span>
          <span class="fan-ico" aria-hidden="true">$ico</span>
        </span>
        <span class="fan-body">
          <span class="fan-div">Divisi $big</span>
          <span class="fan-name">$title</span>
          <span class="fan-tag">@{[ esc($d->{short}) ]}</span>
          <span class="fan-foot">
            <span class="fan-progs">$np pilar &middot; $nprog program</span>
            <span class="fan-go">Lihat Detail <span aria-hidden="true">&rarr;</span></span>
          </span>
        </span>
      </button>
HTML
    my $pitems = '';
    for my $p (@ps) {
      my $progs = '';
      for my $pr (@{ $p->{programs} }) {
        $progs .= '<li>' . esc($pr->{name}) . '</li>';
      }
      $pitems .= <<"HTML";
        <article class="dd-pillar">
          <div class="dd-ptop">
            <span class="dd-pnum" aria-hidden="true">@{[ sprintf('%02d', $p->{num}) ]}</span>
            <h3><a href="program/$p->{slug}.html">@{[ name_html($p) ]}</a></h3>
          </div>
          <p class="dd-ptag">@{[ esc($p->{tagline}) ]}</p>
          <ul class="dd-progs" aria-label="Program dalam pilar @{[ esc($p->{name}) ]}">
            $progs
          </ul>
          <a class="dd-plink" href="program/$p->{slug}.html">Buka Pilar <span aria-hidden="true">&rarr;</span></a>
        </article>
HTML
    }
    $panels .= <<"HTML";
    <article class="dd-panel" id="detail-$d->{slug}" data-div-panel="$d->{slug}" aria-labelledby="ddTitle-$d->{slug}">
      <header class="dd-head">
        <div class="dd-intro">
          <p class="eyebrow">Divisi $big &middot; $np pilar &middot; $nprog program</p>
          <h2 id="ddTitle-$d->{slug}">$title</h2>
          <p class="dd-short">@{[ esc($d->{short}) ]}</p>
          <p class="dd-long">@{[ esc($d->{long}) ]}</p>
        </div>
        <div class="dd-actions">
          <a class="btn btn-gold" href="divisi/$d->{slug}.html">Buka halaman divisi <span aria-hidden="true">&rarr;</span></a>
          <button class="btn btn-outline dd-close" type="button" data-divmap-close>Tutup</button>
        </div>
      </header>
      <div class="dd-pillars">
$pitems      </div>
    </article>
HTML
  }
  my $prevIco = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  my $nextIco = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  my $first = $divs[0];
  my @fps = grep { $_->{division} eq $first->{name} } @pillars;
  my $fprog = 0;
  $fprog += scalar @{ $_->{programs} } for @fps;
  my $fdiv = sprintf('Divisi %02d &middot; %d pilar &middot; %d program', $first->{num}, scalar @fps, $fprog);
  return <<"HTML";
<div class="divmap" data-divmap>
  <div class="fan fan-divmap reveal" data-fan>
    <div class="fan-stage" data-fan-stage>
$cards    </div>
    <div class="fan-bar">
      <div class="fan-ctrl">
        <button class="fan-btn" type="button" data-fan-prev aria-label="Divisi sebelumnya">$prevIco</button>
        <button class="fan-btn" type="button" data-fan-next aria-label="Divisi berikutnya">$nextIco</button>
        <p class="fan-pos" aria-live="polite"><b data-fan-cur>01</b><span> / $TOTAL_DIVISIONS</span></p>
        <p class="fan-now" aria-hidden="true"><span data-fan-div>$fdiv</span><b data-fan-name>@{[ esc($first->{name}) ]}</b></p>
      </div>
      <button class="fan-all fan-map-toggle" type="button" data-divmap-toggle aria-controls="divmap-detail" aria-expanded="false"><span class="fan-toggle-label" data-divmap-toggle-label>Lihat detail divisi</span> <span class="fan-toggle-arrow" aria-hidden="true">&rarr;</span></button>
    </div>
  </div>
  <div class="divmap-detail" id="divmap-detail" data-divmap-detail hidden>
$panels  </div>
</div>
HTML
}

sub build_program {
  my $root = '';
  my $body = <<"HTML";
<main id="main">
  <section class="page-hero" aria-labelledby="pageTitle">
    <div class="wrap">
      <p class="eyebrow">Peta Semua Divisi</p>
      <h1 id="pageTitle">Semua kerja kami, <span>dalam satu konsep.</span></h1>
      <p class="page-lead">Setiap divisi berangkat dari kebutuhan warga dan saling menopang dalam satu ekosistem yang sama &mdash; dari desa dan pemuda sampai pangan, pendidikan, dan pemulihan Gaza.</p>
@{[ division_fan_html() ]}    </div>
  </section>

@{[ cta_html(
  eyebrow => 'Belum tahu mulai dari mana?',
  heading => 'Setiap divisi bisa menjadi pintu masuk.',
  text => 'Buka satu divisi untuk mengenal pilar-pilarnya, atau bicarakan pilihan Anda dengan tim kami.',
  buttons => qq{        @{[ donate_btn('btn btn-gold', 'Dukung Program') ]}\n        <a class="btn btn-outline" href="tentang.html">Kenali Cara Kerja Kami</a>}
) ]}
</main>
HTML

  my $html = head_html(
    root => $root,
    title => "Peta Semua Divisi — $TOTAL_DIVISIONS Divisi, $TOTAL_PILLARS Pilar, $TOTAL_PROGRAMS Program · Program Kerja MyFundAction",
    desc => "Peta Semua Divisi Program Kerja MyFundAction Indonesia: $TOTAL_DIVISIONS divisi — Economic Empowerment, Environment, Food Security, Education, Islamic World — $TOTAL_PILLARS pilar, $TOTAL_PROGRAMS program.",
    body_class => 'page-program'
  ) . header_html(root => $root, active => 'program') . "\n" . $body . "\n" . footer_html(root => $root);
  write_file("$ROOT/program.html", $html);
}

# ---------- DIVISION PAGES ----------
sub build_divisions {
  my $root = '../';
  my $total = scalar @divs;
  for my $d (@divs) {
    my @ps = grep { $_->{division} eq $d->{name} } @pillars;
    my $nprog = 0;
    $nprog += scalar @{ $_->{programs} } for @ps;
    my $img = $div_image{$d->{slug}};

    my $cards = '';
    my $ci = 0;
    for my $p (@ps) {
      my $progs = '';
      for my $pr (@{ $p->{programs} }) {
        $progs .= qq{              <li>} . esc($pr->{name}) . qq{</li>\n};
      }
      my $n = scalar @{ $p->{programs} };
      my $big = sprintf('%02d', $p->{num});
      my $ico = $ICONS[$ci % 4];
      $ci++;
      $cards .= <<"HTML";
        <article class="pcard reveal">
          <a class="pcard-link" href="../program/$p->{slug}.html" aria-label="Buka pilar @{[ esc($p->{name}) ]} — $n program">
            <img class="pcard-bg" src="../@{[ esc($p->{image}) ]}" alt="@{[ esc($p->{imageAlt}) ]}" width="1536" height="1024" loading="lazy">
            <span class="pcard-shade" aria-hidden="true"></span>
            <div class="pcard-top">
              <span class="pcard-big" aria-hidden="true">$big</span>
              <span class="pcard-ico" aria-hidden="true">$ico</span>
            </div>
            <div class="pcard-over">
              <p class="pcard-count">Pilar $p->{num} &middot; $n program</p>
              <h2 class="pcard-title">@{[ name_html($p) ]}</h2>
              <p class="pcard-tagline">@{[ esc($p->{tagline}) ]}</p>
              <ul class="pcard-progs" aria-label="Program dalam pilar @{[ esc($p->{name}) ]}">
$progs              </ul>
              <span class="pcard-go">Jelajahi pilar <span aria-hidden="true">&rarr;</span></span>
            </div>
          </a>
        </article>
HTML
    }

    if (@ps % 2) {
      $cards .= <<"HTML";
        <article class="pcard pcard-promo reveal">
          <div class="pcard-promo-body">
            <p class="eyebrow">Ikut Menopang</p>
            <h2>Divisi ini tumbuh karena ada yang mengambil peran.</h2>
            <p>Jadi relawan, mitra, atau pendukung salah satu pilar di @{[ esc($d->{name}) ]}. Setiap kontribusi dibimbing tim lapangan dan dilaporkan perkembangannya.</p>
            <div class="pcard-promo-actions">
              @{[ donate_btn('btn btn-gold', 'Dukung Divisi Ini') ]}
              <a class="btn btn-outline" href="../program.html">Lihat Divisi Lain</a>
            </div>
          </div>
        </article>
HTML
    }

    my $others = '';
    for my $od (@divs) {
      next if $od->{slug} eq $d->{slug};
      my @ops = grep { $_->{division} eq $od->{name} } @pillars;
      $others .= qq{        <a class="rel-link" href="$od->{slug}.html"><span class="rel-num">$od->{num}</span><span class="rel-body"><b>} . esc($od->{name}) . qq{</b><small>} . scalar(@ops) . qq{ pilar</small></span><span aria-hidden="true">&rarr;</span></a>\n};
    }

    my $split = $d->{name};
    my $h1 = ($split =~ /^(.*\s)(\S+)$/) ? esc($1) . '<span>' . esc($2) . '</span>' : '<span>' . esc($split) . '</span>';

    my $concept = $concept_data->{$d->{slug}};
    my $concept_html = '';
    if ($concept) {
      my $cpr = '';
      my $cpidx = 0;
      for my $pr (@{ $concept->{principles} }) {
        $cpidx++;
        $cpr .= qq{          <article class="principle reveal"><span class="pr-num" aria-hidden="true">0$cpidx</span><h3>} . esc($pr->{title}) . qq{</h3><p>} . esc($pr->{text}) . qq{</p></article>\n};
      }
      $concept_html = <<"HTML";
  <section class="section" id="konsep" aria-labelledby="konsepTitle">
    <div class="wrap">
      <div class="sec-head reveal">
        <p class="eyebrow">Konsep Divisi</p>
        <h2 id="konsepTitle">@{[ esc($concept->{heading}) ]}</h2>
        <p>@{[ esc($concept->{intro}) ]}</p>
      </div>
      <div class="toc-head reveal">
        <p class="eyebrow">Theory of Change</p>
        <h3>Dari masalah ke dampak.</h3>
      </div>
      @{[ toc_html($concept->{toc}) ]}
      <div class="concept reveal" id="prinsip">
        <div class="sec-head">
          <p class="eyebrow">Prinsip Kerja</p>
          <h2>@{[ esc($concept->{principlesHeading}) ]}</h2>
          <p>@{[ esc($concept->{principlesIntro}) ]}</p>
        </div>
        <div class="principles-grid">
$cpr        </div>
      </div>
    </div>
  </section>

HTML
    }

    my $body = <<"HTML";
<main id="main">
  <section class="pillar-hero div-hero" aria-labelledby="divTitle">
    <div class="wrap">
      <nav class="crumb" aria-label="Breadcrumb">
        <a href="../index.html">Beranda</a><span aria-hidden="true">/</span>
        <a href="../program.html">Program</a><span aria-hidden="true">/</span>
        <span aria-current="page">@{[ esc($d->{name}) ]}</span>
      </nav>
      <div class="pillar-hero-grid">
        <div class="pillar-copy">
          <p class="eyebrow">Divisi $d->{num} &middot; Program Kerja</p>
          <h1 id="divTitle">$h1</h1>
          <p class="pillar-lead">@{[ esc($d->{long}) ]}</p>
          <div class="home-meta" aria-label="Ringkasan divisi">
            <span><b>@{[ scalar @ps ]}</b> pilar</span>
            <span><b>$nprog</b> program</span>
            <span><b>24</b> bulan pendampingan</span>
          </div>
          <div class="home-actions">
            <a class="btn btn-gold" href="#pilar">Lihat Pilar Divisi</a>
            @{[ donate_btn('btn btn-outline', 'Dukung Divisi') ]}
          </div>
        </div>
        <figure class="pillar-media">
          <img src="../assets/$img->{file}" alt="@{[ esc($img->{alt}) ]}" width="1536" height="1024">
        </figure>
      </div>
    </div>
  </section>

$concept_html  <section class="section soft" id="pilar" aria-labelledby="pilarTitle">
    <div class="wrap">
      <div class="sec-head reveal">
        <p class="eyebrow">Pilar Program</p>
        <h2 id="pilarTitle">@{[ scalar @ps ]} pilar di divisi @{[ esc($d->{name}) ]}.</h2>
        <p>Setiap pilar punya konsep, isian program, dan bagian integrasinya sendiri. Pilih pilar untuk membuka detail program dan penjelasannya.</p>
      </div>
      <div class="pcard-grid">
$cards      </div>
    </div>
  </section>

  <section class="related" aria-labelledby="otherTitle">
    <div class="wrap">
      <p class="eyebrow">Divisi Lain</p>
      <h2 id="otherTitle">Jelajahi divisi lainnya.</h2>
      <div class="related-grid">
$others      </div>
      <a class="rel-link rel-all" href="../program.html"><span class="rel-name">Kembali ke Peta Divisi</span><span class="rel-num" aria-hidden="true">&rarr;</span></a>
    </div>
  </section>

@{[ cta_html(
  eyebrow => 'Ambil peran',
  heading => 'Setiap pilar bisa menjadi pintu masuk.',
  text => 'Pilih satu pilar di divisi ini untuk memahami isian programnya, atau bicarakan pilihan Anda dengan tim kami.',
  buttons => qq{        @{[ donate_btn('btn btn-gold', 'Dukung Program') ]}\n        <a class="btn btn-outline" href="../program.html">Kembali ke Peta Divisi</a>}
) ]}
</main>
HTML

    my $html = head_html(
      root => $root,
      title => "Divisi " . $d->{name} . " — " . scalar(@ps) . " Pilar, $nprog Program · Program Kerja MyFundAction",
      desc => "Divisi $d->{name} Program Kerja MyFundAction Indonesia: " . join(', ', map { $_->{name} } @ps) . ".",
      body_class => 'page-divisi'
    ) . header_html(root => $root, active => 'program', active_div => $d->{slug}) . "\n" . $body . "\n" . footer_html(root => $root);
    write_file("$DIV/$d->{slug}.html", $html);
  }
}

# ---------- PILLAR PAGES ----------
sub build_pillars {
  my $root = '../';
  for my $p (@pillars) {
    my $div = $div_by_name{$p->{division}};
    my $nprog = scalar @{ $p->{programs} };
    my $ninteg = scalar @{ $p->{integration}{items} };
    my $nsdg = scalar @{ $p->{sdgs} };

    # hero meta
    my $meta = '';
    if ($p->{isEE}) {
      $meta = qq{          <span><b>$nprog</b> ${\ esc($p->{statLabel}) }</span>\n          <span><b>24</b> bulan pendampingan</span>\n          <span><b>5</b> tahap menuju mandiri</span>\n          <span><b>100%</b> diserahkan ke warga</span>\n};
    } else {
      $meta = qq{          <span><b>$nprog</b> program</span>\n          <span><b>$ninteg</b> integrasi lintas pilar</span>\n          <span><b>$nsdg</b> tujuan SDG</span>\n          <span>Serah terima ke komunitas</span>\n};
    }

    # hero visual — every pillar gets a photo like Desa Berkarya
    (my $heroImg = $p->{image}) =~ s{^assets/}{../assets/};
    my $heroCap = $p->{imageCaption} ? qq{\n          <figcaption>@{[ esc($p->{imageCaption}) ]}</figcaption>} : '';
    my $visual = qq{        <figure class="pillar-media reveal">\n          <img src="@{[ esc($heroImg) ]}" alt="@{[ esc($p->{imageAlt}) ]}" width="1536" height="1024">$heroCap\n        </figure>\n};

    # about section
    my $about;
    if ($p->{isEE}) {
      my $prom = '';
      my $idx = 0;
      for my $it (@{ $p->{promises} }) {
        $idx++;
        $prom .= qq{          <li>\n            <span class="p-ico" aria-hidden="true">0$idx</span>\n            <div><strong>} . esc($it->{title}) . qq{</strong><p>} . esc($it->{text}) . qq{</p></div>\n          </li>\n};
      }
      $about = <<"HTML";
  <section class="section" id="tentang">
    <div class="wrap about-grid">
      <div class="about-copy reveal">
        <p class="eyebrow">@{[ esc($p->{about}{eyebrow}) ]}</p>
        <h2>@{[ esc($p->{about}{heading}) ]}</h2>
@{[ join('', map { '        <p>' . esc($_) . '</p>' . "\n" } @{ $p->{about}{paras} }) ]}      </div>
      <ul class="promises reveal" aria-label="Prinsip program">
$prom      </ul>
    </div>
  </section>
HTML
    } else {
      my $prom = '';
      my $idx = 0;
      for my $it (@{ $p->{promises} }) {
        $idx++;
        $prom .= qq{          <article class="principle reveal">\n            <span class="pr-num" aria-hidden="true">0$idx</span>\n            <h3>} . esc($it->{title}) . qq{</h3>\n            <p>} . esc($it->{text}) . qq{</p>\n          </article>\n};
      }
      my @ksib = grep { $_->{division} eq $p->{division} && $_->{slug} ne $p->{slug} } @pillars;
      my $krows = '';
      for my $s (@ksib) {
        $krows .= qq{          <a href="$s->{slug}.html"><span class="ar-num" aria-hidden="true">} . sprintf('%02d', $s->{num}) . qq{</span><span class="ar-body"><b>} . esc($s->{name}) . qq{</b><small>} . esc($s->{tagline}) . qq{</small></span><span class="ar-go" aria-hidden="true">&rarr;</span></a>\n};
      }
      $krows .= qq{          <a href="../divisi/$div->{slug}.html#pilar"><span class="ar-num" aria-hidden="true">$div->{num}</span><span class="ar-body"><b>Divisi } . esc($div->{name}) . qq{</b><small>Semua pilar &amp; program divisi</small></span><span class="ar-go" aria-hidden="true">&rarr;</span></a>\n};
      $about = <<"HTML";
  <section class="section" id="tentang">
    <div class="wrap about-grid">
      <div class="about-copy reveal">
        <p class="eyebrow">@{[ esc($p->{about}{eyebrow}) ]}</p>
        <h2>@{[ esc($p->{about}{heading}) ]}</h2>
@{[ join('', map { '        <p>' . esc($_) . '</p>' . "\n" } @{ $p->{about}{paras} }) ]}      </div>
      <aside class="aside-card reveal" aria-label="Pengetahuan terkait">
        <p class="eyebrow">Pengetahuan Terkait</p>
        <h2 class="aside-title">Pilar lain di @{[ esc($p->{division}) ]}.</h2>
        <div class="aside-rows">
$krows        </div>
      </aside>
    </div>
    <div class="wrap">
      <div class="concept reveal" id="konsep">
        <div class="sec-head">
          <p class="eyebrow">Konsep Pilar</p>
          <h2>Cara @{[ esc($p->{name}) ]} bekerja.</h2>
          <p>Tiga prinsip yang menentukan bagaimana pilar ini dirancang, dijalankan, dan diserahkan kembali ke komunitas.</p>
        </div>
        <div class="principles-grid">
$prom        </div>
      </div>
    </div>
  </section>
HTML
    }

    # programs
    my $cards = '';
    my $pidx = 0;
    for my $pr (@{ $p->{programs} }) {
      $pidx++;
      my $num = sprintf('%02d', $pidx);
      my $en = $pr->{en} ? qq{<span class="sp-en">} . esc($pr->{en}) . qq{</span>} : '';
      my $focus = $pr->{focus} ? qq{\n        <div class="sp-focus"><span>Fokus</span>} . esc($pr->{focus}) . qq{</div>} : '';
      $cards .= <<"HTML";
      <article class="sp-card reveal">
        <div class="sp-top"><span class="sp-num">Program $num</span>$en</div>
        <h3>@{[ esc($pr->{name}) ]}</h3>
        <p class="sp-desc">@{[ esc($pr->{desc}) ]}</p>$focus
        <div class="sp-foot">
          <span class="sp-meta">@{[ esc($div->{name}) ]} &middot; Pilar $p->{num} &middot; Program $pidx dari $nprog</span>
          <a class="sp-link" href="#ajak">Dukung program ini <span aria-hidden="true">&rarr;</span></a>
        </div>
      </article>
HTML
    }

    my $integ_band;
    my $core = '';
    my $ci = 0;
    for my $pr (@{ $p->{programs} }) {
      $ci++;
      $core .= qq{        <article class="integ-card reveal">\n          <span class="ic-num" aria-hidden="true">} . sprintf('%02d', $ci) . qq{</span>\n          <h3>} . esc($pr->{name}) . qq{</h3>\n          <p>} . esc($pr->{focus}) . qq{</p>\n        </article>\n};
    }
    my $ncore = scalar @{ $p->{programs} };
    my $core_cls = $ncore == 1 ? ' cols-1' : $ncore == 2 ? ' cols-2' : ($ncore == 4 ? '' : ' cols-3');
    my $core_label = $ncore == 1 ? '1 program inti' : "$ncore program inti";
    my $links = '';
    my $li = 0;
    for my $it (@{ $p->{integration}{items} }) {
      $li++;
      $links .= qq{          <li><span class="id-num" aria-hidden="true">} . sprintf('%02d', $li) . qq{</span><b>} . esc($it->{division}) . qq{</b><span class="id-desc"><strong>} . esc($it->{title}) . qq{.</strong> } . esc($it->{desc}) . qq{</span></li>\n};
    }
    my $note = $p->{integration}{note} ? qq{        <p class="integ-note">} . esc($p->{integration}{note}) . qq{</p>\n} : '';
    $integ_band = <<"HTML";
      <div class="integ-band reveal" id="integrasi">
        <div class="sec-head">
          <p class="eyebrow">Integrasi Lintas Divisi</p>
          <h2>@{[ esc($p->{integration}{heading}) ]}</h2>
          <p>@{[ esc($p->{integration}{intro}) ]}</p>
        </div>
        <p class="integ-sub">@{[ esc($core_label) ]}</p>
        <div class="integ-grid integ-grid-core$core_cls">
$core        </div>
        <div class="integ-sep" aria-hidden="true"></div>
        <p class="integ-sub">Lintas divisi yang menopang</p>
        <ul class="integ-divs" aria-label="Lintas divisi yang menopang">
$links        </ul>
$note      </div>
HTML

    my $sub_heading = $p->{isEE} ? $p->{subHeading} : ($nprog == 1 ? "Satu program dalam pilar $p->{name}." : "$nprog program dalam pilar $p->{name}.");
    my $sub_intro = $p->{isEE} ? $p->{subIntro} : 'Setiap program bekerja pada bagian berbeda dari tujuan yang sama — dan terhubung dengan pilar lain di sekelilingnya.';

    my $program_section = <<"HTML";
  <section class="section soft" id="program">
    <div class="wrap">
      <div class="sec-head reveal">
        <p class="eyebrow">Isian Program</p>
        <h2>@{[ esc($sub_heading) ]}</h2>
        <p>@{[ esc($sub_intro) ]}</p>
      </div>
      <div class="prog-grid">
$cards      </div>

$integ_band    </div>
  </section>
HTML

    # timeline (EE only)
    my $timeline = '';
    if ($p->{isEE}) {
      $timeline = <<"HTML";
  <section class="section" id="alur">
    <div class="wrap">
      <div class="sec-head reveal">
        <p class="eyebrow">Alur Pendampingan</p>
        <h2>24 bulan, lima tahap, satu tujuan: mandiri.</h2>
        <p>Setiap tahap punya indikator lulus. Kami tidak berpindah tahap hanya karena jadwal, tetapi karena kelompoknya siap.</p>
      </div>
@{[ timeline_html() ]}      <p class="steps-foot reveal"><b>Bulan 24 bukan akhir.</b> Itu titik ketika komunitas mengambil alih &mdash; dan kami mulai menyiapkan komunitas berikutnya.</p>
    </div>
  </section>
HTML
    }

    # outcomes + SDGs
    my $outcomes = '';
    my $oidx = 0;
    for my $o (@{ $p->{outcomes} }) {
      $outcomes .= qq{        <article class="impact reveal">\n          <span class="icon" aria-hidden="true">$ICONS[$oidx % 4]</span>\n          <h3>} . esc($o->{title}) . qq{</h3>\n          <p>} . esc($o->{text}) . qq{</p>\n        </article>\n};
      $oidx++;
    }
    my $outcome_section = <<"HTML";
  <section class="section @{[$p->{isEE} ? 'soft' : '']}" id="dampak">
    <div class="wrap">
      <div class="sec-head reveal">
        <p class="eyebrow">Dampak yang Diukur</p>
        <h2>Yang berubah karena @{[ esc($p->{name}) ]}.</h2>
        <p>Setiap indikator dimulai dari baseline dan diakhiri dengan angka yang bisa diperiksa. Bukan hanya jumlah peserta, tetapi perubahan yang bertahan.</p>
      </div>
      <div class="impact-grid">
$outcomes      </div>
@{[ sdg_html(root => $root, numbers => $p->{sdgs}) ]}    </div>
  </section>
HTML

    # partner section (EE only)
    my $partner = '';
    if ($p->{isEE}) {
      my $table = partner_table_html($p->{table});
      my $donors = donor_grid_html(name => $p->{name});
      $partner = <<"HTML";
  <section class="section" id="mitra">
    <div class="wrap">
      <div class="sec-head reveal">
        <p class="eyebrow">Untuk Mitra &amp; Donor</p>
        <h2>Dukungan yang meninggalkan bekas.</h2>
        <p>@{[ esc($p->{partnerIntro}) ]}</p>
      </div>
$donors$table      <p class="source">Rentang biaya bersifat ilustratif untuk perencanaan kemitraan, dihitung per program untuk satu siklus pendampingan. Angka final disesuaikan dengan hasil pemetaan lapangan.</p>
    </div>
  </section>
HTML
    }

    # related
    my @sibs = grep { $_->{division} eq $p->{division} && $_->{slug} ne $p->{slug} } @pillars;
    my $rel = '';
    for my $s (@sibs) {
      $rel .= qq{        <a class="rel-link" href="$s->{slug}.html"><span class="rel-num">$s->{num}</span><span class="rel-name">} . esc($s->{name}) . qq{</span></a>\n};
    }
    if (!@sibs) {
      $rel = '';
    }
    my $related = <<"HTML";
  <section class="related" aria-label="Pilar lain">
    <div class="wrap">
      <p class="eyebrow">Pilar Lain</p>
      <h2>@{[ @sibs ? 'Pilar lain di divisi ' . esc($p->{division}) . '.' : 'Jelajahi pilar lain.' ]}</h2>
      <div class="related-links">
$rel        <a class="rel-link rel-all" href="../divisi/$div->{slug}.html"><span class="rel-name">Semua pilar divisi @{[ esc($div->{name}) ]}</span><span class="rel-num" aria-hidden="true">&rarr;</span></a>
      </div>
    </div>
  </section>
HTML

    my $cta_buttons;
    if ($p->{isEE}) {
      $cta_buttons = qq{        @{[ donate_btn('btn btn-gold', 'Dukung Program') ]}\n        <button class="btn btn-outline" type="button" data-print>Cetak Ringkasan Program</button>};
    } else {
      $cta_buttons = qq{        @{[ donate_btn('btn btn-gold', 'Dukung Pilar Ini') ]}\n        <a class="btn btn-outline" href="../divisi/$div->{slug}.html">Lihat Divisi ${\ esc($div->{name}) }</a>};
    }
    my $cta = cta_html(
      eyebrow => esc($p->{cta}{eyebrow}),
      heading => esc($p->{cta}{heading}),
      text => esc($p->{cta}{text}),
      buttons => $cta_buttons
    );

    # goal nav — pillar pills only
    my @dp = grep { $_->{division} eq $p->{division} } @pillars;
    my $pills = '';
    for my $q (@dp) {
      my $qbig = sprintf('%02d', $q->{num});
      if ($q->{slug} eq $p->{slug}) {
        $pills .= qq{        <span class="goal-pill is-active" aria-current="page"><i>$qbig</i>} . esc($q->{name}) . qq{</span>\n};
      } else {
        $pills .= qq{        <a class="goal-pill" href="$q->{slug}.html"><i>$qbig</i>} . esc($q->{name}) . qq{</a>\n};
      }
    }
    my $goal_nav = <<"HTML";
  <div class="goal-nav" aria-label="Navigasi pilar">
    <div class="wrap">
      <div class="goal-pills" aria-label="Pilar di divisi @{[ esc($div->{name}) ]}">
$pills      </div>
    </div>
  </div>
HTML

    my $body = <<"HTML";
<main id="main">
  <section class="goal-hero" aria-labelledby="pillarTitle">
    <div class="wrap">
      <nav class="crumb" aria-label="Jejak navigasi">
        <a href="../index.html">Beranda</a><span aria-hidden="true">/</span>
        <a href="../program.html">Program</a><span aria-hidden="true">/</span>
        <a href="../divisi/$div->{slug}.html">@{[ esc($div->{name}) ]}</a><span aria-hidden="true">/</span>
        <span aria-current="page">@{[ esc($p->{name}) ]}</span>
      </nav>
      <div class="goal-hero-grid">
        <div class="goal-copy">
          <p class="goal-eyebrow">@{[ esc($div->{name}) ]} &middot; Pilar $p->{num} dari $TOTAL_PILLARS</p>
          <div class="goal-title-row">
            <span class="goal-num" aria-hidden="true">@{[ sprintf('%02d', $p->{num}) ]}</span>
            <h1 id="pillarTitle" tabindex="-1">@{[ name_html($p) ]}</h1>
          </div>
          <p class="pillar-tagline">@{[ esc($p->{tagline}) ]}</p>
          <p class="pillar-lead">@{[ esc($p->{lead}) ]}</p>
          <div class="goal-meta" aria-label="Ringkasan pilar">
$meta          </div>
          <div class="goal-actions">
            <a class="btn btn-light" href="#program">Lihat Isian Program</a>
            @{[ donate_btn('btn btn-ghost', 'Dukung Pilar Ini') ]}
          </div>
        </div>
        <div class="goal-visual">
$visual        </div>
      </div>
    </div>
  </section>

$goal_nav

$about

$program_section

$timeline

$outcome_section

$partner

$related

$cta
</main>
HTML

    my $desc = $p->{short} || $p->{lead};
    $desc = $p->{lead} if length($desc) < 40;
    my $html = head_html(
      root => $root,
      title => "$p->{name} — Pilar $p->{num} · Program Kerja MyFundAction Indonesia",
      desc => $desc,
      body_class => 'page-pillar'
    ) . header_html(root => $root, active => 'program', active_div => $div->{slug}) . "\n" . $body . "\n" . footer_html(root => $root);
    write_file("$PROG/$p->{slug}.html", $html);
  }
}

# ---------- DAMPAK ----------
sub build_dampak {
  my $root = '';
  my $impact = '';
  my @cards = (
    ['Pendapatan naik', 'Pendapatan rumah tangga dan pelaku usaha dibandingkan dengan baseline sebelum pendampingan.'],
    ['Akses layanan naik', 'Rumah tangga terlayani air bersih, layanan kesehatan, pangan bergizi, dan ruang belajar yang lebih dekat dan layak.'],
    ['Kerja tercipta', 'Serapan kerja di unit usaha baru, UMKM yang naik kapasitas, dan layanan komunitas.'],
    ['Lembaga mandiri', 'BUMDes, koperasi, atau kelompok warga mengelola aset, fasilitas, dan modal setelah program berjalan.']
  );
  my $ci = 0;
  for my $c (@cards) {
    $impact .= qq{        <article class="impact reveal">\n          <span class="icon" aria-hidden="true">$ICONS[$ci % 4]</span>\n          <h3>} . esc($c->[0]) . qq{</h3>\n          <p>} . esc($c->[1]) . qq{</p>\n        </article>\n};
    $ci++;
  }

  my @measure = (
    ['Baseline sebelum pendampingan', 'Data awal pendapatan, akses, dan kondisi usaha dicatat sebelum program dimulai — sehingga perubahan bisa dibandingkan, bukan diklaim.'],
    ['Indikator & target disepakati', 'Setiap pilar punya indikator dan target yang disepakati bersama warga dan mitra, diturunkan dari kebutuhan lapangan — bukan dari angka umum.'],
    ['Indikator lulus per tahap', 'Program berpindah tahap karena kelompoknya siap, bukan karena kalender. Setiap tahap punya syarat lulus yang jelas.'],
    ['Laporan per tahap', 'Mitra menerima capaian dan catatan lapangan di setiap tahap pendampingan, ditambah data dashboard yang bisa diperiksa.'],
    ['Verifikasi & evaluasi akhir', 'Capaian akhir diuji ulang lewat kunjungan lapangan, data dashboard, dan suara warga sebelum program dinyatakan selesai.'],
    ['Serah terima & pemantauan', 'Aset, layanan, dan kelembagaan diserahkan ke warga; dampaknya dipantau berkala setelah pendampingan berakhir.']
  );
  my $ms = '';
  my $mi = 0;
  for my $m (@measure) {
    $mi++;
    $ms .= qq{        <article class="principle reveal"><span class="pr-num" aria-hidden="true">0$mi</span><h3>} . esc($m->[0]) . qq{</h3><p>} . esc($m->[1]) . qq{</p></article>\n};
  }

  my $body = <<"HTML";
<main id="main">
  <section class="page-hero" aria-labelledby="pageTitle">
    <div class="wrap">
      <p class="eyebrow">Dampak</p>
      <h1 id="pageTitle">Dampak yang <span>bisa dipertanggungjawabkan.</span></h1>
      <p class="page-lead">Setiap indikator dimulai dari baseline dan diakhiri dengan angka yang bisa diperiksa. Bukan hanya jumlah peserta, tetapi perubahan yang bertahan setelah program selesai.</p>
      <div class="page-meta">
        <span><b>$TOTAL_DIVISIONS</b> divisi</span>
        <span><b>$TOTAL_PILLARS</b> pilar</span>
        <span><b>$TOTAL_PROGRAMS</b> program</span>
        <span><b>24</b> bulan pendampingan</span>
      </div>
    </div>
  </section>

  @{[ facts_html(more => 0) ]}

  <section class="section" id="perubahan">
    <div class="wrap">
      <div class="sec-head reveal">
        <p class="eyebrow">Perubahan yang Kami Ukur</p>
        <h2>Yang berubah karena program berjalan.</h2>
        <p>Empat perubahan yang paling kami jaga: pendapatan, akses layanan, kerja, dan kelembagaan. Semuanya dibandingkan dengan kondisi sebelum pendampingan.</p>
      </div>
      <div class="impact-grid">
$impact      </div>
    </div>
  </section>

  <section class="section soft" id="mengukur">
    <div class="wrap">
      <div class="sec-head reveal">
        <p class="eyebrow">Cara Kami Mengukur</p>
        <h2>Dari baseline ke serah terima.</h2>
        <p>Enam tahap yang membuat angka program bisa dipertanggungjawabkan &mdash; dari pengukuran awal sampai pemantauan setelah serah terima.</p>
      </div>
      <div class="principles-grid measure-grid">
$ms      </div>
    </div>
  </section>

  <section class="section" id="sdgs">
    <div class="wrap">
      <div class="sec-head reveal">
        <p class="eyebrow">SDGs</p>
        <h2>Selaras dengan tujuan global.</h2>
        <p>Program kerja kami dipetakan ke Tujuan Pembangunan Berkelanjutan yang paling dekat dengan dampaknya &mdash; dari kemiskinan dan kelaparan sampai ekosistem darat, laut, dan kemitraan.</p>
      </div>
@{[ sdg_html(root => $root, numbers => \@ALL_SDGS, label => 'Tujuan yang didukung') ]}    </div>
  </section>

  <section class="section" id="dashboard" style="padding-top:0">
    <div class="wrap">
      <div class="dash-banner reveal">
        <div>
          <p class="eyebrow">Dashboard Dampak</p>
          <h2>Setiap rupiah yang Anda titipkan, kami pertanggungjawabkan.</h2>
          <p>Rekap sebaran kegiatan, penerima manfaat, dan relawan MyFundAction di Indonesia dan mancanegara &mdash; dengan filter program, tahun, dan negara.</p>
        </div>
        <div class="dash-actions">
          <a class="btn btn-gold" href="dashboard-myfundaction.html">Buka Dashboard Dampak <span aria-hidden="true">&rarr;</span></a>
        </div>
      </div>
    </div>
  </section>

@{[ cta_html(
  eyebrow => 'Mulai dari satu pilar',
  heading => 'Dampak yang bertahan dimulai dari satu keputusan.',
  text => 'Pilih satu pilar, satu program, atau satu peran. Kami akan menyusun rencana bersama — dengan anggaran, indikator, dan laporan yang jelas.',
  buttons => qq{        @{[ donate_btn('btn btn-gold', 'Dukung Program') ]}\n        <a class="btn btn-outline" href="program.html">Jelajahi $TOTAL_DIVISIONS Divisi</a>}
) ]}
</main>
HTML

  my $html = head_html(
    root => $root,
    title => "Dampak — Program Kerja · MyFundAction Indonesia",
    desc => 'Dampak Program Kerja MyFundAction Indonesia: angka kegiatan, penerima manfaat, perubahan yang diukur, SDGs, dan dashboard dampak.',
    body_class => 'page-dampak'
  ) . header_html(root => $root, active => 'dampak') . "\n" . $body . "\n" . footer_html(root => $root);
  write_file("$ROOT/dampak.html", $html);
}

# ---------- DUKUNG PROGRAM ----------
sub build_dukung {
  my $root = '';
  my @rows = (
    { name => 'Desa Berkarya', location => 'Wilayah agraris, pesisir & desa wisata', target => "\x{b1}295 penerima", range => 'Rp75–500 juta' },
    { name => 'Pemuda Bertumbuh', location => 'Pusat komunitas & kota kabupaten', target => '80 pemuda', range => 'Rp120–300 juta' },
    { name => 'UMKM Berkembang', location => 'Sentra ritel & pasar lokal', target => '100 pelaku UMKM', range => 'Rp100–300 juta' },
    { name => 'Rumah Karya Kriya', location => 'Pemukiman & sentra produksi rumahan', target => '100 perempuan / pengrajin', range => 'Rp150–350 juta' },
    { name => 'Inklusi Mandiri', location => 'Perkotaan & sentra inklusi', target => '50 penyandang disabilitas', range => 'Rp150–350 juta' }
  );
  my $table = partner_table_html(\@rows);
  my $donors = donor_grid_html(name => 'satu pilar');

  my @steps = (
    ['Pilih pilar atau program', 'Tentukan pilar yang paling dekat dengan tujuan Anda — dari desa, pemuda, dan UMKM sampai air bersih, pangan, sekolah, atau pemulihan Gaza.'],
    ['Susun rencana bersama', 'Kami menyusun anggaran, sasaran, indikator, dan jadwal bersama Anda — disesuaikan dengan hasil pemetaan lapangan.'],
    ['Jalankan & laporkan per tahap', 'Pendampingan berjalan dengan indikator lulus. Anda menerima laporan capaian dan data baseline di setiap tahap.']
  );
  my $steps = '';
  my $si = 0;
  for my $s (@steps) {
    $si++;
    $steps .= qq{        <article class="principle reveal"><span class="pr-num" aria-hidden="true">0$si</span><h3>} . esc($s->[0]) . qq{</h3><p>} . esc($s->[1]) . qq{</p></article>\n};
  }

  my $body = <<"HTML";
<main id="main">
  <section class="page-hero" aria-labelledby="pageTitle">
    <div class="wrap">
      <p class="eyebrow">Untuk Mitra &amp; Donor</p>
      <h1 id="pageTitle">Dukungan yang <span>meninggalkan bekas.</span></h1>
      <p class="page-lead">Dukungan tidak harus besar untuk berarti. Tiga cara paling sering dipakai mitra kami &mdash; dan semuanya bisa diukur.</p>
      <div class="page-meta">
        <span><b>$TOTAL_DIVISIONS</b> divisi</span>
        <span><b>$TOTAL_PILLARS</b> pilar</span>
        <span><b>$TOTAL_PROGRAMS</b> program</span>
        <span><b>100</b>% diserahkan ke warga</span>
      </div>
    </div>
  </section>

  <section class="section" id="cara">
    <div class="wrap">
      <div class="sec-head reveal">
        <p class="eyebrow">Cara Berkontribusi</p>
        <h2>Tiga cara yang paling sering dipakai mitra.</h2>
        <p>Dari pendanaan satu siklus sampai komitmen pembelian rutin dan keahlian tim Anda.</p>
      </div>
$donors    </div>
  </section>

  <section class="section soft" id="paket">
    <div class="wrap">
      <div class="sec-head reveal">
        <p class="eyebrow">Paket Kemitraan</p>
        <h2>Pilih pilar yang ingin Anda dukung.</h2>
        <p>Ringkasan sasaran dan rentang dukungan lima pilar Economic Empowerment untuk satu siklus pendampingan.</p>
      </div>
$table      <p class="source">Rentang biaya bersifat ilustratif untuk perencanaan kemitraan, dihitung per program untuk satu siklus pendampingan. Angka final disesuaikan dengan hasil pemetaan lapangan.</p>
      <p class="support-note reveal">Di luar lima pilar ekonomi, dukungan dapat diarahkan ke @{[ $TOTAL_PILLARS - 5 ]} pilar lain &mdash; kesehatan, air bersih, lingkungan, pangan, pendidikan, dan pemulihan komunitas Muslim. <a href="program.html">Lihat daftar lengkap $TOTAL_PILLARS pilar <span aria-hidden="true">&rarr;</span></a></p>
    </div>
  </section>

  <section class="section" id="mulai">
    <div class="wrap">
      <div class="sec-head reveal">
        <p class="eyebrow">Cara Mulai</p>
        <h2>Tiga langkah, satu rencana yang jelas.</h2>
      </div>
      <div class="principles-grid">
$steps      </div>
    </div>
  </section>

@{[ cta_html(
  eyebrow => 'Mulai dari mana?',
  heading => 'Satu keputusan bisa memulai satu ekosistem.',
  text => 'Pilih satu pilar, satu program, atau satu peran. Kami akan menyusun rencana bersama — dengan anggaran, indikator, dan laporan yang jelas.',
  buttons => qq{        @{[ donate_btn('btn btn-gold', 'Dukung Program') ]}\n        <a class="btn btn-outline" href="program.html">Jelajahi $TOTAL_DIVISIONS Divisi</a>}
) ]}
</main>
HTML

  my $html = head_html(
    root => $root,
    title => "Dukung Program — Untuk Mitra & Donor · Program Kerja MyFundAction Indonesia",
    desc => 'Dukung Program Kerja MyFundAction Indonesia: adopsi satu siklus pilar, menjadi off-taker, atau mengirim pendamping. Lihat paket kemitraan dan cara mulai.',
    body_class => 'page-dukung'
  ) . header_html(root => $root, active => 'dukung') . "\n" . $body . "\n" . footer_html(root => $root);
  write_file("$ROOT/dukung-program.html", $html);
}

build_home();
build_tentang();
build_program();
build_divisions();
build_pillars();
build_dampak();
build_dukung();
print "Done. pillars=$TOTAL_PILLARS programs=$TOTAL_PROGRAMS divisions=$TOTAL_DIVISIONS\n";
