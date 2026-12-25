const byCy = name => `[data-cy="${name}"]`;

describe('ScreenLog main user journey', () => {
    it('registers, logs in, searches, views details, and updates a watchlist item', () => {
        const email = `screenlog-${Date.now()}-${Cypress._.random(100000, 999999)}@example.com`;
        const password = 'ScreenLog123!';

        cy.visit('/register');
        cy.get(byCy('name-input')).type('Test User');
        cy.get(byCy('email-input')).type(email);
        cy.get(byCy('password-input')).type(password);
        cy.get(byCy('register-submit')).click();

        cy.location('pathname').should('match', /^\/catalog(;jsessionid=.*)?$/);
        cy.get(byCy('logout-button')).should('be.visible').click();

        cy.location('pathname').should('match', /^\/login(;jsessionid=.*)?$/);
        cy.get(byCy('email-input')).type(email);
        cy.get(byCy('password-input')).type(password);
        cy.get(byCy('login-submit')).click();

        cy.location('pathname').should('match', /^\/catalog(;jsessionid=.*)?$/);
        cy.get(byCy('logout-button')).should('be.visible');

        cy.get(byCy('search-input')).clear().type('Arrival');
        cy.get(byCy('search-submit')).click();

        const card = `${byCy('movie-card')}[data-title-id="arrival"]`;
        cy.get(card).should('be.visible').and('contain.text', 'Arrival');

        cy.intercept('GET', '/api/titles/arrival').as('details');
        cy.get(card).find(byCy('details-button')).click();

        cy.wait('@details').then(({ response }) => {
            expect(response.statusCode).to.eq(200);
            expect(response.body.title).to.eq('Arrival');
            cy.get(byCy('dialog-title')).should('be.visible').and('have.text', response.body.title);
            cy.get('#dialog-meta').should('be.visible').and('contain.text', String(response.body.releaseYear));
            cy.get('#dialog-synopsis').should('be.visible').and('have.text', response.body.synopsis);
            cy.get('#dialog-director').should('contain.text', response.body.creator);
        });

        cy.get(byCy('dialog-close')).click();

        cy.get(card).find(byCy('add-watchlist-button')).click();
        cy.get(card).find(byCy('add-watchlist-button')).should('be.disabled');

        cy.get(byCy('watchlist-link')).click();
        cy.location('pathname').should('match', /^\/watchlist(;jsessionid=.*)?$/);

        const item = `${byCy('watchlist-item')}[data-title-id="arrival"]`;
        cy.get(item).should('be.visible').and('contain.text', 'Arrival');
        cy.get(item).find(byCy('status-select')).should('have.value', 'PLAN_TO_WATCH').select('COMPLETED');
        cy.get(item).find(byCy('save-status-button')).click();
        cy.get(item).find(byCy('status-select')).should('have.value', 'COMPLETED');

        cy.reload();
        cy.get(item).find(byCy('status-select')).should('have.value', 'COMPLETED');
    });
});
