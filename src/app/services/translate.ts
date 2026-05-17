import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TranslateService {

  private _lang = signal<string>(localStorage.getItem('lang') || 'pt');

  get lang() { return this._lang(); }

  setLang(lang: string): void {
    this._lang.set(lang);
    localStorage.setItem('lang', lang);
  }

  toggleLang(): void {
    this.setLang(this._lang() === 'pt' ? 'en' : 'pt');
  }

  private dict: Record<string, Record<string, string>> = {
    // NAVBAR
    'shop': { pt: 'Loja', en: 'Shop' },
    'cart': { pt: 'Carrinho', en: 'Cart' },
    'login': { pt: 'Entrar', en: 'Login' },
    'logout': { pt: 'Sair', en: 'Logout' },
    'admin': { pt: 'Admin', en: 'Admin' },

    // CATÁLOGO
    'welcome': { pt: 'Bem-vindo à ShopAO', en: 'Welcome to ShopAO' },
    'subtitle': { pt: 'Os melhores produtos ao melhor preço em Angola', en: 'The best products at the best price in Angola' },
    'search': { pt: 'Pesquisar produtos...', en: 'Search products...' },
    'products_found': { pt: 'produtos encontrados', en: 'products found' },
    'categories': { pt: 'Categorias', en: 'Categories' },
    'all_products': { pt: 'Todos os produtos', en: 'All products' },
    'sort_by': { pt: 'Ordenar por', en: 'Sort by' },
    'relevance': { pt: 'Relevância', en: 'Relevance' },
    'price_low': { pt: 'Preço: menor primeiro', en: 'Price: low to high' },
    'price_high': { pt: 'Preço: maior primeiro', en: 'Price: high to low' },
    'name_az': { pt: 'Nome A-Z', en: 'Name A-Z' },
    'loading': { pt: 'A carregar...', en: 'Loading...' },
    'out_of_stock': { pt: 'Esgotado', en: 'Out of stock' },
    'last_units': { pt: 'Últimas unidades', en: 'Last units' },
    'add_to_cart': { pt: 'Adicionar ao carrinho', en: 'Add to cart' },
    'no_products': { pt: 'Nenhum produto encontrado', en: 'No products found' },
    'try_another': { pt: 'Tenta pesquisar por outro termo', en: 'Try another search term' },
    'see_all': { pt: 'Ver todos os produtos', en: 'See all products' },
    'login_to_buy': { pt: 'Entra para comprar', en: 'Login to buy' },
    'added_cart': { pt: 'adicionado ao carrinho!', en: 'added to cart!' },
    'error_add': { pt: 'Erro ao adicionar', en: 'Error adding to cart' },

    // CARRINHO
    'my_cart': { pt: 'O meu carrinho', en: 'My cart' },
    'need_login': { pt: 'Precisas de entrar', en: 'You need to login' },
    'login_to_cart': { pt: 'Entra na tua conta para ver o carrinho', en: 'Sign in to see your cart' },
    'empty_cart': { pt: 'Carrinho vazio', en: 'Empty cart' },
    'no_products_cart': { pt: 'Ainda não adicionaste nenhum produto', en: 'You have not added any products yet' },
    'go_shopping': { pt: 'Ir às compras', en: 'Go shopping' },
    'per_unit': { pt: 'por unidade', en: 'per unit' },
    'products': { pt: 'Produtos', en: 'Products' },
    'delivery': { pt: 'Entrega', en: 'Delivery' },
    'free': { pt: 'Grátis', en: 'Free' },
    'order_summary': { pt: 'Resumo da compra', en: 'Order summary' },
    'checkout': { pt: 'Finalizar compra', en: 'Checkout' },
    'continue_shopping': { pt: 'Continuar a comprar', en: 'Continue shopping' },
    'clear_cart': { pt: 'Limpar carrinho', en: 'Clear cart' },

    // CHECKOUT
    'checkout_title': { pt: 'Finalizar compra', en: 'Checkout' },
    'order_confirmed': { pt: 'Pedido confirmado!', en: 'Order confirmed!' },
    'success_msg': { pt: 'O teu pedido foi realizado com sucesso.', en: 'Your order was placed successfully.' },
    'order_word': { pt: 'Pedido', en: 'Order' },
    'order_summary_title': { pt: 'Resumo do pedido', en: 'Order summary' },
    'confirm_order': { pt: 'Confirmar pedido', en: 'Confirm order' },
    'payment_method': { pt: 'Método de pagamento', en: 'Payment method' },
    'cash_delivery': { pt: 'Pagamento na entrega', en: 'Cash on delivery' },
    'place_order': { pt: 'Confirmar pedido', en: 'Place order' },
    'processing': { pt: 'A processar...', en: 'Processing...' },
    'back_cart': { pt: 'Voltar ao carrinho', en: 'Back to cart' },
    'order_error': { pt: 'Erro ao fazer pedido', en: 'Order error' },

    // LOGIN
    'sign_in': { pt: 'Entrar na conta', en: 'Sign in' },
    'welcome_back': { pt: 'Bem-vindo de volta!', en: 'Welcome back!' },
    'email': { pt: 'Email', en: 'Email' },
    'password': { pt: 'Password', en: 'Password' },
    'forgot_password': { pt: 'Esqueceste a password?', en: 'Forgot password?' },
    'no_account': { pt: 'Não tens conta?', en: "Don't have an account?" },
    'register': { pt: 'Registar', en: 'Register' },
    'fill_all': { pt: 'Preenche todos os campos', en: 'Fill all fields' },
    'invalid_credentials': { pt: 'Credenciais inválidas', en: 'Invalid credentials' },
    'login_error': { pt: 'Erro ao entrar', en: 'Login error' },

    // REGISTO
    'create_account': { pt: 'Criar conta', en: 'Create account' },
    'join_shop': { pt: 'Junta-te à ShopAO', en: 'Join ShopAO today' },
    'full_name': { pt: 'Nome completo', en: 'Full name' },
    'your_name': { pt: 'O teu nome', en: 'Your name' },
    'confirm_password': { pt: 'Confirmar password', en: 'Confirm password' },
    'passwords_no_match': { pt: 'As passwords não coincidem', en: 'Passwords do not match' },
    'min_6': { pt: 'Password com mínimo 6 caracteres', en: 'Min 6 characters' },
    'already_account': { pt: 'Já tens conta?', en: 'Already have an account?' },
    'register_error': { pt: 'Erro ao registar', en: 'Register error' },

    // RECUPERAR PASSWORD
    'reset_password': { pt: 'Recuperar password', en: 'Reset password' },
    'enter_email_reset': { pt: 'Insere o teu email para receber o código', en: 'Enter your email to receive the code' },
    'send_code': { pt: 'Enviar código', en: 'Send code' },
    'reset_code': { pt: 'Código de recuperação', en: 'Reset code' },
    'paste_code': { pt: 'Cola o código aqui', en: 'Paste code here' },
    'new_password': { pt: 'Nova password', en: 'New password' },
    'reset_btn': { pt: 'Redefinir password', en: 'Reset password' },
    'back_login': { pt: 'Voltar ao login', en: 'Back to login' },
    'enter_email': { pt: 'Insere o teu email', en: 'Enter your email' },
    'password_changed': { pt: 'Password alterada com sucesso!', en: 'Password changed successfully!' },

    // CATEGORIAS
    'Electrónica': { pt: 'Electrónica', en: 'Electronics' },
    'Telemóveis': { pt: 'Telemóveis', en: 'Mobile Phones' },
    'Computadores': { pt: 'Computadores', en: 'Computers' },
    'Vestuário Masculino': { pt: 'Vestuário Masculino', en: "Men's Clothing" },
    'Vestuário Feminino': { pt: 'Vestuário Feminino', en: "Women's Clothing" },
    'Calçado': { pt: 'Calçado', en: 'Footwear' },
    'Acessórios': { pt: 'Acessórios', en: 'Accessories' },
    'Casa & Cozinha': { pt: 'Casa & Cozinha', en: 'Home & Kitchen' },
    'Desporto & Fitness': { pt: 'Desporto & Fitness', en: 'Sports & Fitness' },
    'Alimentação': { pt: 'Alimentação', en: 'Food' },
    'Livros & Educação': { pt: 'Livros & Educação', en: 'Books & Education' },
    'Beleza & Cuidado Pessoal': { pt: 'Beleza & Cuidado Pessoal', en: 'Beauty & Personal Care' },

    // ADMIN
    'admin_panel': { pt: 'Painel Admin', en: 'Admin Panel' },
    'dashboard': { pt: 'Dashboard', en: 'Dashboard' },
    'products_mgmt': { pt: 'Gestão de Produtos', en: 'Product Management' },
    'orders_mgmt': { pt: 'Gestão de Pedidos', en: 'Order Management' },
    'customers_mgmt': { pt: 'Gestão de Clientes', en: 'Customer Management' },
    'total_products': { pt: 'Total de Produtos', en: 'Total Products' },
    'total_orders': { pt: 'Total de Pedidos', en: 'Total Orders' },
    'pending': { pt: 'Pendentes', en: 'Pending' },
    'customers': { pt: 'Clientes', en: 'Customers' },
    'out_stock': { pt: 'Sem Stock', en: 'Out of Stock' },
    'revenue': { pt: 'Receita', en: 'Revenue' },
    'recent_orders': { pt: 'Pedidos Recentes', en: 'Recent Orders' },
    'view_all': { pt: 'Ver todos', en: 'View all' },
    'new_product': { pt: 'Novo Produto', en: 'New Product' },
    'edit_product': { pt: 'Editar Produto', en: 'Edit Product' },
    'product_name': { pt: 'Nome do produto *', en: 'Product name *' },
    'category': { pt: 'Categoria *', en: 'Category *' },
    'select': { pt: 'Seleccionar', en: 'Select' },
    'price': { pt: 'Preço (AOA) *', en: 'Price (AOA) *' },
    'stock': { pt: 'Stock *', en: 'Stock *' },
    'description': { pt: 'Descrição', en: 'Description' },
    'image_url': { pt: 'URL da Imagem', en: 'Image URL' },
    'save': { pt: 'Guardar', en: 'Save' },
    'cancel': { pt: 'Cancelar', en: 'Cancel' },
    'products_list': { pt: 'Lista de Produtos', en: 'Products List' },
    'all_orders': { pt: 'Todos os Pedidos', en: 'All Orders' },
    'all_customers': { pt: 'Todos os Clientes', en: 'All Customers' },
    'customer': { pt: 'Cliente', en: 'Customer' },
    'name': { pt: 'Nome', en: 'Name' },
    'orders': { pt: 'Pedidos', en: 'Orders' },
    'total_spent': { pt: 'Total Gasto', en: 'Total Spent' },
    'status': { pt: 'Estado', en: 'Status' },
    'registered': { pt: 'Registo', en: 'Registered' },
    'actions': { pt: 'Acções', en: 'Actions' },
    'active': { pt: 'Activo', en: 'Active' },
    'blocked': { pt: 'Bloqueado', en: 'Blocked' },
    'block': { pt: 'Bloquear', en: 'Block' },
    'unblock': { pt: 'Desbloquear', en: 'Unblock' },
    'no_customers': { pt: 'Sem clientes registados', en: 'No customers yet' },
    'new_category': { pt: 'Nova Categoria', en: 'New Category' },
    'category_name': { pt: 'Nome da categoria', en: 'Category name' },
    'create': { pt: 'Criar', en: 'Create' },
    'existing_categories': { pt: 'Categorias Existentes', en: 'Existing Categories' },
    'export_csv': { pt: 'Exportar CSV', en: 'Export CSV' },
    'fill_required': { pt: 'Preenche os campos obrigatórios (*)', en: 'Fill required fields (*)' },
    'product_saved': { pt: 'Produto guardado!', en: 'Product saved!' },
    'category_created': { pt: 'Categoria criada!', en: 'Category created!' },
    'are_you_sure': { pt: 'Tens a certeza?', en: 'Are you sure?' },
    'date': { pt: 'Data', en: 'Date' },
    'update': { pt: 'Actualizar', en: 'Update' },
    'no_orders': { pt: 'Sem pedidos ainda', en: 'No orders yet' },
  };

  t(key: string): string {
    const lang = this._lang();
    return this.dict[key]?.[lang] ?? this.dict[key]?.['pt'] ?? key;
  }

  // Traduz o nome de uma categoria
  translateCategory(name: string): string {
    return this.dict[name]?.[this._lang()] ?? name;
  }
}