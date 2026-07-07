// Mobile Navigation Toggle
document.addEventListener('DOMContentLoaded', () => {
    const menuBtn = document.getElementById('menu-btn');
    const sidebar = document.getElementById('sidebar');

    if (menuBtn && sidebar) {
        menuBtn.addEventListener('click', () => {
            sidebar.classList.toggle('active');
            const icon = menuBtn.querySelector('i');
            if (icon) {
                if (sidebar.classList.contains('active')) {
                    icon.className = 'fas fa-times';
                } else {
                    icon.className = 'fas fa-bars';
                }
            }
        });
    }

    // Highlight Active Link in Navigation
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        // Simple match for root and matching sub-paths
        if (href === 'index.html' && (currentPath.endsWith('/') || currentPath.endsWith('index.html'))) {
            link.classList.add('active');
        } else if (href && currentPath.includes(href) && href !== 'index.html') {
            link.classList.add('active');
        }
    });

    // Initialize Blog page if we are on blog.html
    if (document.getElementById('blog-posts-container')) {
        loadBlogPosts();
    }

    // Initialize Post page if we are on post.html
    if (document.getElementById('post-content')) {
        loadBlogPost();
    }
});

// Load and render all blog posts on blog.html
async function loadBlogPosts() {
    const container = document.getElementById('blog-posts-container');
    try {
        const response = await fetch('posts.json');
        const posts = await response.json();

        if (posts.length === 0) {
            container.innerHTML = '<p>Статей ще немає. Завітайте згодом!</p>';
            return;
        }

        let html = '';
        posts.forEach(post => {
            html += `
                <article class="blog-item">
                    <h3><a href="post.html?id=${post.id}">${post.title}</a></h3>
                    <div class="blog-meta">
                        <span><i class="far fa-calendar-alt"></i> ${post.date}</span>
                        ${post.tags ? ` | <span><i class="fas fa-tags"></i> ${post.tags.join(', ')}</span>` : ''}
                    </div>
                    <p>${post.excerpt}</p>
                    <a href="post.html?id=${post.id}" class="link-text">Читати далі <i class="fas fa-arrow-right"></i></a>
                </article>
            `;
        });
        container.innerHTML = html;
    } catch (error) {
        console.error('Error fetching blog posts:', error);
        container.innerHTML = '<p>Помилка завантаження блогу. Переконайтеся, що posts.json створено та містить правильний формат.</p>';
    }
}

// Load and render a single blog post on post.html
async function loadBlogPost() {
    const contentContainer = document.getElementById('post-content');
    const titleElement = document.getElementById('post-title');
    const metaElement = document.getElementById('post-meta');

    // Get post ID from query parameter
    const urlParams = new URLSearchParams(window.location.search);
    const postId = urlParams.get('id');

    if (!postId) {
        contentContainer.innerHTML = '<p>Статтю не знайдено або ID статті не вказано.</p>';
        return;
    }

    try {
        // Fetch posts catalog
        const responseCatalog = await fetch('posts.json');
        const posts = await responseCatalog.json();
        const postMeta = posts.find(p => p.id === postId);

        if (!postMeta) {
            contentContainer.innerHTML = '<p>Статтю не знайдено в каталозі.</p>';
            return;
        }

        // Set title and metadata
        titleElement.textContent = postMeta.title;
        document.title = `${postMeta.title} | Блог`;
        
        // Dynamically update SEO description if meta tag exists
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) {
            metaDesc.setAttribute('content', postMeta.excerpt);
        }

        metaElement.innerHTML = `
            <span><i class="far fa-calendar-alt"></i> ${postMeta.date}</span>
            ${postMeta.tags ? ` | <span><i class="fas fa-tags"></i> ${postMeta.tags.join(', ')}</span>` : ''}
        `;

        // Fetch actual markdown content
        const markdownResponse = await fetch(`posts/${postId}.md`);
        if (!markdownResponse.ok) {
            throw new Error('Markdown file not found');
        }
        const markdownText = await markdownResponse.text();

        // Parse and display
        if (typeof marked !== 'undefined') {
            contentContainer.innerHTML = marked.parse(markdownText);
            // Highlight code blocks if Prism is loaded
            if (typeof Prism !== 'undefined') {
                Prism.highlightAll();
            }
        } else {
            contentContainer.innerHTML = `<pre style="white-space: pre-wrap;">${markdownText}</pre>`;
        }

    } catch (error) {
        console.error('Error loading blog post:', error);
        contentContainer.innerHTML = '<p>Помилка завантаження вмісту статті. Переконайтеся, що файл .md існує в папці posts/.</p>';
    }
}
