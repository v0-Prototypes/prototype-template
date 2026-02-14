  const fs = require('fs');                                                                                                                                                                                 const glob = require('glob');
  const path = require('path');                                                                                                                                                                           
  
  // PostHog API key from environment
  const POSTHOG_API_KEY = process.env.POSTHOG_API_KEY;

  if (!POSTHOG_API_KEY) {
    console.error('❌ Error: POSTHOG_API_KEY environment variable not set');
    process.exit(1);
  }

  // PostHog initialization snippet
  const POSTHOG_SNIPPET = `
  <!-- PostHog Analytics (Auto-injected by CI/CD) -->
  <script>
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var
  o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.async=!0,p.src=s.api_
  host+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var
  e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="capture identify alias people.set people.set_once set_config    
  register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled onFeatureFlags getFeatureFlag getFeatureFlagPayload reloadFeatureFlags group        
  updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures getActiveMatchingSurveys getSurveys getNextSurveyStep".split("
  "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    posthog.init('${POSTHOG_API_KEY}', {
      api_host: 'https://app.posthog.com',
      autocapture: true,
      capture_pageview: true,
      capture_pageleave: true
    });
  </script>
  `;

  console.log(' Searching for HTML files...');

  // Find all HTML files (common patterns for web apps)
  const patterns = [
    '**/*.html',
    '**/index.html',
    'public/**/*.html',
    'dist/**/*.html',
    'build/**/*.html',
    'out/**/*.html'
  ];

  let filesFound = 0;
  let filesInjected = 0;

  patterns.forEach(pattern => {
    const files = glob.sync(pattern, {
      ignore: ['node_modules/**', '.git/**', '**/node_modules/**'],
      nodir: true
    });

    files.forEach(file => {
      filesFound++;

      try {
        let content = fs.readFileSync(file, 'utf8');

        // Check if PostHog is already injected
        if (content.includes('posthog.init') || content.includes('app.posthog.com')) {
          console.log(`⏭️  Skipping ${file} (PostHog already present)`);
          return;
        }

        // Check if file has a <head> tag
        if (!content.includes('<head>') && !content.includes('<head ')) {
          console.log(`⏭️  Skipping ${file} (no <head> tag found)`);
          return;
        }

        // Inject PostHog snippet before </head>
        if (content.includes('</head>')) {
          content = content.replace('</head>', `${POSTHOG_SNIPPET}\n</head>`);
        } else if (content.includes('<head>')) {
          content = content.replace('<head>', `<head>${POSTHOG_SNIPPET}\n`);
        }

        // Write back to file
        fs.writeFileSync(file, content, 'utf8');
        filesInjected++;
        console.log(`✅ Injected PostHog into ${file}`);

      } catch (error) {
        console.error(`❌ Error processing ${file}:`, error.message);
      }
    });
  });

  console.log('\n📊 Summary:');
  console.log(`   Files found: ${filesFound}`);
  console.log(`   Files injected: ${filesInjected}`);

  if (filesInjected === 0 && filesFound === 0) {
    console.warn('\n⚠️  Warning: No HTML files found. PostHog may not be tracking properly.');
    console.warn('   Make sure your build process generates HTML files before deployment.');
  }

  console.log('\n✨ PostHog injection complete!');

  6. Paste that code into the text box
  7. Scroll down and click "Commit new file"
