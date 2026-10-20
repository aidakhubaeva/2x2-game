
export class Modal{
    constructor(element, onClose) {
        this.element = element;
        this.onClose = onClose;
        this.container = document.querySelector('#modal');
        this.cloneTemplate();
        this.addCloseListener();
    }

    cloneTemplate() {
        const template = this.element.content.cloneNode(true);
        this.container.innerHTML = '';
        this.container.append(template);
    }

    open() {
        this.container.style.display = 'flex';
        document.body.classList.add('modal-open');
    }

    addCloseListener() {
        const buttons = this.container.querySelectorAll('.btn-close');
        buttons.forEach(button => {
            button.addEventListener('click', () => {
                this.container.style.display = 'none';
                document.body.classList.remove('modal-open');
                if (this.onClose) {
                    this.onClose();
                }
            });
        });
    }
}

